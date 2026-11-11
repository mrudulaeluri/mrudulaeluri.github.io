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
  lane: LaneId;
  x: number;
  y: number;
}

const graph = buildGraph();

function hexToRgba(hex: string, a: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

/**
 * The hero graph: nine lane nodes, projects orbiting their primary lane,
 * edges between lanes that share projects, and packets travelling along them.
 */
export function SystemsMap() {
  const { theme, focusLane } = useUI();
  const reduced = usePrefersReducedMotion();
  const pageVisible = usePageVisible();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useSize(wrapRef);
  const inView = useInView(wrapRef, { threshold: 0.05 });
  const [hover, setHover] = useState<Hit | null>(null);
  const hoverRef = useRef<LaneId | null>(null);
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
    const lanePos = graph.laneNodes.map((n) => ({
      x: w / 2 + (n.nx - 0.5) * s,
      y: h / 2 + (n.ny - 0.5) * s,
      r: Math.min(34, Math.max(19, 14 + n.count * 2.4)) * (s / 520),
    }));
    const cx = w / 2;
    const cy = h / 2;
    const edgeGeo = graph.edges.map((e) => {
      const a = lanePos[e.a];
      const b = lanePos[e.b];
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      // Bow each edge away from the centre so chords do not pile up in the middle.
      const dx = mx - cx;
      const dy = my - cy;
      const d = Math.hypot(dx, dy) || 1;
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const bow = Math.min(0.28 * len, s * 0.16);
      return { cx: mx + (dx / d) * bow, cy: my + (dy / d) * bow };
    });
    return { w, h, s, lanePos, edgeGeo, cx, cy };
  }, [size]);

  const draw = useCallback(
    (dt: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const { w, h, s, lanePos, edgeGeo } = geometry;
      if (w === 0 || h === 0) return;
      const pal = palettes[theme];
      const laneColor = (id: LaneId) => (theme === "dark" ? laneById[id].dark : laneById[id].light);
      const mono = `500 ${Math.max(10, 11 * (s / 520))}px ${getComputedStyle(canvas).getPropertyValue("--font-mono") || "monospace"}`;
      const heading = `700 ${Math.max(11, 13 * (s / 520))}px ${getComputedStyle(canvas).getPropertyValue("--font-heading") || "sans-serif"}`;
      const t = timeRef.current;
      const hovered = hoverRef.current;

      // Ease per-lane focus values.
      for (let i = 0; i < lanes.length; i++) {
        const target = hovered === null ? 0 : lanes[i].id === hovered ? 1 : -1;
        const cur = focus.current[i];
        focus.current[i] = reduced ? target : cur + (target - cur) * Math.min(1, dt * 10);
      }
      const dimFor = (idx: number) => {
        const f = focus.current[idx];
        return f < 0 ? 1 + f * 0.65 : 1;
      };

      ctx.clearRect(0, 0, w, h);

      // Reference ring, like a dimension circle on a drawing.
      ctx.save();
      ctx.setLineDash([3, 6]);
      ctx.strokeStyle = pal.line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, s * 0.36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Edges.
      graph.edges.forEach((e, i) => {
        const a = lanePos[e.a];
        const b = lanePos[e.b];
        const g = edgeGeo[i];
        const related = hovered !== null && (e.aId === hovered || e.bId === hovered);
        const alpha = hovered === null ? 0.28 : related ? 0.75 : 0.08;
        ctx.strokeStyle = related ? hexToRgba(laneColor(hovered as LaneId), alpha) : pal.glow ? `rgba(148,163,184,${alpha})` : `rgba(30,58,138,${alpha})`;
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
        const alpha = related ? 1 : 0.15;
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
        const orbitR = lane.r + 10 + p.orbit * 9 * (s / 520);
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
        // Count inside.
        ctx.font = heading;
        ctx.fillStyle = hexToRgba(col, dim);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(n.count), pos.x, pos.y + 1);
      });

      // Labels last, outside the orbit band, with a halo so orbiting dots never cut through them.
      graph.laneNodes.forEach((n, i) => {
        const pos = lanePos[i];
        const f = Math.max(0, focus.current[i]);
        const dim = dimFor(i);
        const dx = pos.x - w / 2;
        const dy = pos.y - h / 2;
        const d = Math.hypot(dx, dy) || 1;
        const offset = pos.r + 34 * (s / 520);
        let lx = pos.x + (dx / d) * offset;
        let ly = pos.y + (dy / d) * offset;
        ctx.font = mono;
        const tw = ctx.measureText(n.label).width;
        const sideways = Math.abs(dx) >= s * 0.12;
        let align: CanvasTextAlign = sideways ? (dx > 0 ? "left" : "right") : "center";
        let baseline: CanvasTextBaseline = sideways ? "middle" : dy > 0 ? "top" : "bottom";
        // If a side label would run off the canvas, tuck it under (or over) the node instead.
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
        ctx.fillStyle = hexToRgba(pal.text === "#e6edf7" ? "#e6edf7" : "#15213a", (0.78 + f * 0.22) * dim);
        ctx.fillText(n.label, lx, ly);
      });
    },
    [geometry, theme, reduced],
  );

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

  // Animation loop.
  useEffect(() => {
    if (!animate) {
      draw(0);
      return;
    }
    lastRef.current = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastRef.current) / 1000);
      lastRef.current = now;
      timeRef.current += dt;
      draw(dt);
      rafRef.current = requestAnimationFrame(loop);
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
    (x: number, y: number): LaneId | null => {
      const { lanePos } = geometry;
      for (let i = 0; i < lanePos.length; i++) {
        const p = lanePos[i];
        if (Math.hypot(p.x - x, p.y - y) <= p.r + 8) return lanes[i].id;
      }
      return null;
    },
    [geometry],
  );

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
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
    const lane = hitTest(e.clientX - rect.left, e.clientY - rect.top);
    if (lane) focusLane(lane);
  };

  const tipLane = hover ? laneById[hover.lane] : null;
  const tipCount = hover ? graph.laneNodes.find((n) => n.id === hover.lane)?.count ?? 0 : 0;

  return (
    <div ref={wrapRef} className="relative aspect-square w-full">
      <canvas
        ref={canvasRef}
        className="h-full w-full"
        style={{ cursor: hover ? "pointer" : "default", touchAction: "manipulation" }}
        role="img"
        aria-label="Systems map: nine engineering lanes with projects orbiting them and packets travelling along the edges between lanes that share projects. Use the lane list below to filter the Project Lab."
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
            <button type="button" className="chip" data-lane={n.id} onClick={() => focusLane(n.id)}>
              {laneById[n.id].name}: {n.count} projects
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
