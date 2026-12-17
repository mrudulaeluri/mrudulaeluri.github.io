"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { lanes, laneById, type LaneId } from "@/data/lanes";
import { useUI } from "@/components/providers/UIProvider";
import { useInView, usePageVisible, usePrefersReducedMotion, useSize } from "@/lib/hooks";
import { palettes } from "@/lib/theme";
import { buildGraph, quad } from "@/lib/graph";

interface Packet {
  edge: number;
  t: number;
  dir: 1 | -1;
  speed: number;
}

interface Hit {
  lane: LaneId | "all";
  x: number;
  y: number;
}

const graph = buildGraph();
const projectCount = graph.projectNodes.length;

function hexToRgba(hex: string, a: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

/**
 * The Systems Map at the top of the Projects section: nine lane nodes on a wide
 * ellipse, projects orbiting their primary lane, edges between lanes that share
 * projects, packets travelling along them, and a centre node with the project
 * count. Hover a lane for its project list; click to filter the grid. The active
 * filter tile is mirrored here as a highlighted lane.
 */
export function SystemsMap() {
  const { theme, lane: activeLane, focusLane } = useUI();
  const reduced = usePrefersReducedMotion();
  const pageVisible = usePageVisible();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useSize(wrapRef);
  const inView = useInView(wrapRef, { threshold: 0.05 });
  const [hover, setHover] = useState<Hit | null>(null);
  const hoverRef = useRef<LaneId | "all" | null>(null);
  const activeRef = useRef<LaneId | "all">(activeLane);
  const focus = useRef<number[]>(lanes.map(() => 0));
  const packets = useRef<Packet[]>([]);
  const spawnAcc = useRef<number[]>(graph.edges.map(() => 0));
  const timeRef = useRef(0);
  const lastRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const fontsReady = useRef(false);

  const animate = !reduced && inView && pageVisible;

  const geometry = useMemo(() => {
    const w = size.width;
    const h = size.height;
    const s = Math.min(w, h);
    const scale = Math.min(1.1, Math.max(0.75, h / 520));
    const cx = w / 2;
    const cy = h / 2;
    // Lane nodes sit on an ellipse that uses the width of the container.
    const ry = h * 0.33;
    const rx = Math.min(w * 0.4, ry * 2.6);
    const lanePos = graph.laneNodes.map((n) => ({
      x: cx + ((n.nx - 0.5) / 0.315) * rx,
      y: cy + ((n.ny - 0.5) / 0.315) * ry,
      r: Math.min(34, Math.max(19, 14 + n.count * 2.4)) * scale,
    }));
    const edgeGeo = graph.edges.map((e) => {
      const a = lanePos[e.a];
      const b = lanePos[e.b];
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      // Bow each edge away from the centre so chords do not pile up on the hub.
      const dx = mx - cx;
      const dy = my - cy;
      const d = Math.hypot(dx, dy) || 1;
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const bow = Math.min(0.28 * len, s * 0.16);
      return { cx: mx + (dx / d) * bow, cy: my + (dy / d) * bow };
    });
    const hubR = 46 * scale;
    return { w, h, s, scale, lanePos, edgeGeo, cx, cy, hubR };
  }, [size]);

  const draw = useCallback(
    (dt: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const { w, h, scale, lanePos, edgeGeo, cx, cy, hubR } = geometry;
      if (w === 0 || h === 0) return;
      const pal = palettes[theme];
      const laneColor = (id: LaneId) => (theme === "dark" ? laneById[id].dark : laneById[id].light);
      const monoFamily = getComputedStyle(canvas).getPropertyValue("--font-mono") || "monospace";
      const headingFamily = getComputedStyle(canvas).getPropertyValue("--font-heading") || "sans-serif";
      const mono = `500 ${Math.round(11 * scale)}px ${monoFamily}`;
      const heading = `700 ${Math.round(13 * scale)}px ${headingFamily}`;
      const t = timeRef.current;
      const hovered = hoverRef.current === "all" ? null : hoverRef.current;
      const active = activeRef.current === "all" ? null : activeRef.current;

      // Ease per-lane focus values: hover wins, otherwise the active filter is lit.
      for (let i = 0; i < lanes.length; i++) {
        const id = lanes[i].id;
        const target = hovered !== null ? (id === hovered ? 1 : -1) : active === id ? 1 : 0;
        const cur = focus.current[i];
        focus.current[i] = reduced ? target : cur + (target - cur) * Math.min(1, dt * 10);
      }
      const dimFor = (idx: number) => {
        const f = focus.current[idx];
        return f < 0 ? 1 + f * 0.65 : 1;
      };

      ctx.clearRect(0, 0, w, h);

      // Spokes from the hub to each lane.
      lanePos.forEach((p, i) => {
        const id = lanes[i].id;
        const related = hovered === null || id === hovered;
        const dx = p.x - cx;
        const dy = p.y - cy;
        const d = Math.hypot(dx, dy) || 1;
        const lit = hovered === id || (hovered === null && active === id);
        ctx.strokeStyle = lit ? hexToRgba(laneColor(id), 0.55) : related ? pal.line : "rgba(128,128,128,0.06)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx + (dx / d) * (hubR + 6), cy + (dy / d) * (hubR + 6));
        ctx.lineTo(p.x - (dx / d) * p.r, p.y - (dy / d) * p.r);
        ctx.stroke();
      });

      // Edges.
      graph.edges.forEach((e, i) => {
        const a = lanePos[e.a];
        const b = lanePos[e.b];
        const g = edgeGeo[i];
        const related = hovered !== null && (e.aId === hovered || e.bId === hovered);
        const alpha = hovered === null ? 0.22 : related ? 0.7 : 0.06;
        ctx.strokeStyle = related
          ? hexToRgba(laneColor(hovered as LaneId), alpha)
          : pal.glow
            ? `rgba(148,163,184,${alpha})`
            : `rgba(30,58,138,${alpha})`;
        ctx.lineWidth = 0.8 + e.weight * 0.45;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(g.cx, g.cy, b.x, b.y);
        ctx.stroke();
      });

      // Packets.
      if (!reduced) {
        graph.edges.forEach((e, i) => {
          spawnAcc.current[i] += dt;
          const interval = 3.2 / e.weight;
          if (spawnAcc.current[i] > interval && packets.current.length < 48) {
            spawnAcc.current[i] = 0;
            packets.current.push({ edge: i, t: 0, dir: Math.random() > 0.5 ? 1 : -1, speed: 0.18 + Math.random() * 0.1 });
          }
        });
        packets.current = packets.current.filter((p) => {
          p.t += dt * p.speed;
          return p.t < 1;
        });
      } else if (packets.current.length === 0) {
        graph.edges.forEach((e, i) => {
          packets.current.push({ edge: i, t: 0.35 + (i % 3) * 0.15, dir: 1, speed: 0 });
        });
      }
      for (const p of packets.current) {
        const e = graph.edges[p.edge];
        const a = lanePos[e.a];
        const b = lanePos[e.b];
        const g = edgeGeo[p.edge];
        const tt = p.dir === 1 ? p.t : 1 - p.t;
        const [x, y] = quad(a.x, a.y, g.cx, g.cy, b.x, b.y, tt);
        const col = laneColor(e.colorFrom);
        const related = hovered === null || e.aId === hovered || e.bId === hovered;
        const alpha = related ? 0.85 : 0.12;
        if (pal.glow) {
          const grad = ctx.createRadialGradient(x, y, 0, x, y, 7);
          grad.addColorStop(0, hexToRgba(col, 0.5 * alpha));
          grad.addColorStop(1, hexToRgba(col, 0));
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(x, y, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = hexToRgba(col, alpha);
        ctx.beginPath();
        ctx.arc(x, y, pal.glow ? 2.2 : 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Project nodes orbiting their primary lane.
      for (const p of graph.projectNodes) {
        const lane = lanePos[p.laneIndex];
        const ang = p.angle0 + (reduced ? 0 : t * p.speed);
        const orbitR = lane.r + 10 + p.orbit * 9 * scale;
        const x = lane.x + Math.cos(ang) * orbitR;
        const y = lane.y + Math.sin(ang) * orbitR;
        const lit = hovered !== null && p.lanes.includes(hovered);
        const dim = hovered === null ? 1 : lit ? 1 : 0.25;
        const col = laneColor(p.lane);
        ctx.fillStyle = hexToRgba(col, 0.9 * dim);
        ctx.beginPath();
        ctx.arc(x, y, lit ? 3.6 : 2.6, 0, Math.PI * 2);
        ctx.fill();
        if (lit) {
          ctx.strokeStyle = hexToRgba(col, 0.5);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Lane nodes.
      graph.laneNodes.forEach((n, i) => {
        const pos = lanePos[i];
        const col = laneColor(n.id);
        const f = Math.max(0, focus.current[i]);
        const dim = dimFor(i);
        const r = pos.r * (1 + f * 0.12);
        if (pal.glow) {
          const grad = ctx.createRadialGradient(pos.x, pos.y, r * 0.6, pos.x, pos.y, r * (2.3 + f * 0.6));
          grad.addColorStop(0, hexToRgba(col, (0.32 + f * 0.25) * dim));
          grad.addColorStop(1, hexToRgba(col, 0));
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, r * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = pal.glow ? pal.surface : pal.bg;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(col, (0.85 + f * 0.15) * dim);
        ctx.lineWidth = 1.5 + f;
        ctx.stroke();
        if (!pal.glow) {
          // Blueprint: register ticks like a drawn component.
          ctx.strokeStyle = hexToRgba(col, 0.7 * dim);
          ctx.lineWidth = 1;
          for (let k = 0; k < 4; k++) {
            const a = (k * Math.PI) / 2;
            ctx.beginPath();
            ctx.moveTo(pos.x + Math.cos(a) * (r + 2), pos.y + Math.sin(a) * (r + 2));
            ctx.lineTo(pos.x + Math.cos(a) * (r + 6), pos.y + Math.sin(a) * (r + 6));
            ctx.stroke();
          }
        }
        // The active filter gets a dashed selection ring so the tiles and the map agree.
        if (active === n.id) {
          ctx.save();
          ctx.setLineDash([3, 4]);
          ctx.strokeStyle = hexToRgba(col, 0.9);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, r + 9, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.font = heading;
        ctx.fillStyle = hexToRgba(col, dim);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(n.count), pos.x, pos.y + 1);
      });

      // Hub: the live project count.
      {
        const hubHot = hoverRef.current === "all";
        if (pal.glow) {
          const grad = ctx.createRadialGradient(cx, cy, hubR * 0.8, cx, cy, hubR * 2);
          grad.addColorStop(0, hexToRgba(pal.accent, hubHot ? 0.3 : 0.18));
          grad.addColorStop(1, hexToRgba(pal.accent, 0));
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, hubR * 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = pal.glow ? pal.surface : pal.bg;
        ctx.beginPath();
        ctx.arc(cx, cy, hubR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = hubHot ? 2 : 1.5;
        ctx.stroke();
        if (!pal.glow) {
          ctx.save();
          ctx.setLineDash([2, 4]);
          ctx.strokeStyle = hexToRgba(pal.accent, 0.6);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, hubR + 7, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `800 ${Math.round(22 * scale)}px ${headingFamily}`;
        ctx.fillStyle = pal.text;
        ctx.fillText(String(projectCount), cx, cy - 6 * scale);
        ctx.font = `500 ${Math.round(10 * scale)}px ${monoFamily}`;
        ctx.fillStyle = pal.muted;
        ctx.fillText("projects", cx, cy + 12 * scale);
      }

      // Labels last, outside the orbit band, with a halo so orbiting dots never cut through them.
      graph.laneNodes.forEach((n, i) => {
        const pos = lanePos[i];
        const f = Math.max(0, focus.current[i]);
        const dim = dimFor(i);
        const dx = pos.x - cx;
        const dy = pos.y - cy;
        const d = Math.hypot(dx, dy) || 1;
        const offset = pos.r + 34 * scale;
        let lx = pos.x + (dx / d) * offset;
        let ly = pos.y + (dy / d) * offset;
        ctx.font = mono;
        const tw = ctx.measureText(n.label).width;
        const sideways = Math.abs(dx) >= w * 0.08;
        let align: CanvasTextAlign = sideways ? (dx > 0 ? "left" : "right") : "center";
        let baseline: CanvasTextBaseline = sideways ? "middle" : dy > 0 ? "top" : "bottom";
        if ((align === "left" && lx + tw > w - 4) || (align === "right" && lx - tw < 4)) {
          align = "center";
          baseline = dy > 0 ? "top" : "bottom";
          lx = Math.min(w - tw / 2 - 4, Math.max(tw / 2 + 4, pos.x));
          ly = pos.y + (dy > 0 ? 1 : -1) * (pos.r + 10);
        }
        ctx.textAlign = align;
        ctx.textBaseline = baseline;
        ctx.lineJoin = "round";
        ctx.lineWidth = 4;
        ctx.strokeStyle = pal.bg;
        ctx.strokeText(n.label, lx, ly);
        ctx.fillStyle = hexToRgba(pal.text, (0.78 + f * 0.22) * dim);
        ctx.fillText(n.label, lx, ly);
      });
    },
    [geometry, theme, reduced],
  );

  // Mirror the filter tiles: when the active lane changes, redraw.
  useEffect(() => {
    activeRef.current = activeLane;
    if (!animate) draw(0);
  }, [activeLane, animate, draw]);

  // Resize the backing store.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size.width === 0) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(size.width * dpr);
    canvas.height = Math.round(size.height * dpr);
    const ctx = canvas.getContext("2d");
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(0);
  }, [size, draw]);

  // Animation loop, capped near 30fps. Paused off screen, in background tabs and under reduced motion.
  useEffect(() => {
    if (!animate) {
      draw(0);
      return;
    }
    lastRef.current = performance.now();
    const loop = (now: number) => {
      rafRef.current = requestAnimationFrame(loop);
      const elapsed = now - lastRef.current;
      if (elapsed < 30) return;
      const dt = Math.min(0.05, elapsed / 1000);
      lastRef.current = now;
      timeRef.current += dt;
      draw(dt);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [animate, draw]);

  // Redraw once fonts are available so labels use the right face.
  useEffect(() => {
    if (fontsReady.current) return;
    document.fonts?.ready.then(() => {
      fontsReady.current = true;
      draw(0);
    });
  }, [draw]);

  const hitTest = useCallback(
    (x: number, y: number): LaneId | "all" | null => {
      const { lanePos, cx, cy, hubR } = geometry;
      for (let i = 0; i < lanePos.length; i++) {
        const p = lanePos[i];
        if (Math.hypot(p.x - x, p.y - y) <= p.r + 8) return lanes[i].id;
      }
      if (Math.hypot(cx - x, cy - y) <= hubR + 4) return "all";
      return null;
    },
    [geometry],
  );

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    // Screen pixels to the canvas's own CSS pixels, in case the page is scaled with CSS zoom.
    const scale = rect.width / (e.currentTarget.offsetWidth || rect.width) || 1;
    const x = (e.clientX - rect.left) / scale;
    const y = (e.clientY - rect.top) / scale;
    const lane = hitTest(x, y);
    if (lane !== hoverRef.current) {
      hoverRef.current = lane;
      if (!animate) draw(0);
    }
    setHover(lane ? { lane, x, y } : null);
  };

  const onLeave = () => {
    hoverRef.current = null;
    setHover(null);
    if (!animate) draw(0);
  };

  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scale = rect.width / (e.currentTarget.offsetWidth || rect.width) || 1;
    const lane = hitTest((e.clientX - rect.left) / scale, (e.clientY - rect.top) / scale);
    if (lane) focusLane(lane);
  };

  const tipLane = hover && hover.lane !== "all" ? laneById[hover.lane] : null;
  const tipCount = tipLane ? graph.laneNodes.find((n) => n.id === tipLane.id)?.count ?? 0 : 0;

  return (
    <div ref={wrapRef} className="relative h-[480px] w-full xl:h-[540px]">
      <canvas
        ref={canvasRef}
        className="h-full w-full"
        style={{ cursor: hover ? "pointer" : "default", touchAction: "manipulation" }}
        role="img"
        aria-label={`Systems map: ${projectCount} projects across nine engineering lanes, with projects orbiting their home lane and packets travelling along the edges between lanes that share projects. Use the lane tiles below to filter the projects.`}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onClick={onClick}
      />
      {tipLane && hover && (
        <div
          role="tooltip"
          className="card pointer-events-none absolute z-10 min-w-[180px] px-3 py-2"
          style={{
            left: Math.min(hover.x + 14, geometry.w - 210),
            top: Math.min(hover.y + 14, geometry.h - 40 - 18 * (tipCount + 2)),
          }}
          data-lane={tipLane.id}
        >
          <div className="flex items-center gap-2 font-heading text-sm font-medium">
            <span className="h-2 w-2 rounded-full" style={{ background: "var(--lane)" }} aria-hidden="true" />
            {tipLane.name}
          </div>
          <ul className="mt-1.5 space-y-0.5 font-mono text-[11px] text-muted">
            {graph.projectNodes
              .filter((p) => p.lanes.includes(tipLane.id))
              .map((p) => (
                <li key={p.slug} className="flex items-center gap-1.5">
                  <span className="h-1 w-1 rounded-full" style={{ background: "var(--lane)" }} aria-hidden="true" />
                  {p.name}
                </li>
              ))}
          </ul>
          <div className="mt-1.5 font-mono text-[11px] text-muted">
            {tipCount} {tipCount === 1 ? "project" : "projects"} · click to filter
          </div>
        </div>
      )}
      <ul className="sr-only-focusable absolute left-0 top-0 z-10 flex flex-wrap gap-2 rounded-lg bg-bg-elev p-3" aria-label="Lanes on the map">
        {graph.laneNodes.map((n) => (
          <li key={n.id}>
            <button type="button" className="chip" data-lane={n.id} aria-pressed={activeLane === n.id} onClick={() => focusLane(n.id)}>
              {laneById[n.id].name}: {n.count} projects
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
