"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Architecture } from "@/data/types";
import type { Tone } from "@/data/lanes";
import { useSize } from "@/lib/hooks";

const NODE_W = 172;
const NODE_H = 56;
const COL_GAP = 52;
const ROW_GAP = 18;
const PAD = 12;

function wrap(text: string, max = 18): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 2);
}

/**
 * Lays nodes out in layers by longest path from a source. Layers run left to
 * right when there is room and top to bottom when there is not, so the diagram
 * stays legible on a phone. Hovering or focusing a component shows the reason
 * for that choice.
 */
export function ArchitectureDiagram({ arch, lane }: { arch: Architecture; lane: Tone }) {
  const [active, setActive] = useState<string | null>(null);
  const uid = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const { width: containerW } = useSize(wrapRef);

  const layers = useMemo(() => {
    const ids = arch.nodes.map((n) => n.id);
    const out = new Map<string, string[]>(ids.map((id) => [id, []]));
    for (const [a, b] of arch.edges) out.get(a)?.push(b);
    const layer = new Map<string, number>(ids.map((id) => [id, 0]));
    for (let pass = 0; pass < ids.length; pass++) {
      let changed = false;
      for (const a of ids) {
        for (const b of out.get(a) ?? []) {
          if (ids.indexOf(b) > ids.indexOf(a) && (layer.get(b) ?? 0) < (layer.get(a) ?? 0) + 1) {
            layer.set(b, (layer.get(a) ?? 0) + 1);
            changed = true;
          }
        }
      }
      if (!changed) break;
    }
    const groups: string[][] = [];
    for (const id of ids) (groups[layer.get(id) ?? 0] ??= []).push(id);
    return groups;
  }, [arch]);

  const horizontalWidth = layers.length * NODE_W + (layers.length - 1) * COL_GAP + PAD * 2;
  const vertical = containerW > 0 && containerW < horizontalWidth;

  const layout = useMemo(() => {
    const pos = new Map<string, { x: number; y: number }>();
    const maxPerLayer = Math.max(...layers.map((l) => l.length));
    let width: number;
    let height: number;
    if (!vertical) {
      height = maxPerLayer * NODE_H + (maxPerLayer - 1) * ROW_GAP + PAD * 2;
      width = horizontalWidth;
      layers.forEach((ids, li) => {
        const colH = ids.length * NODE_H + (ids.length - 1) * ROW_GAP;
        const y0 = (height - colH) / 2;
        ids.forEach((id, ri) => pos.set(id, { x: PAD + li * (NODE_W + COL_GAP), y: y0 + ri * (NODE_H + ROW_GAP) }));
      });
    } else {
      const gapX = 14;
      width = maxPerLayer * NODE_W + (maxPerLayer - 1) * gapX + PAD * 2;
      const gapY = 44;
      height = layers.length * NODE_H + (layers.length - 1) * gapY + PAD * 2;
      layers.forEach((ids, li) => {
        const rowW = ids.length * NODE_W + (ids.length - 1) * gapX;
        const x0 = (width - rowW) / 2;
        ids.forEach((id, ci) => pos.set(id, { x: x0 + ci * (NODE_W + gapX), y: PAD + li * (NODE_H + gapY) }));
      });
    }
    return { pos, width, height };
  }, [layers, vertical, horizontalWidth]);

  const svgRef = useRef<SVGSVGElement>(null);
  // On touch, a tap anywhere outside the diagram clears the selection.
  useEffect(() => {
    if (!active) return;
    const clear = (e: PointerEvent) => {
      if (svgRef.current && !svgRef.current.contains(e.target as Node)) setActive(null);
    };
    document.addEventListener("pointerdown", clear);
    return () => document.removeEventListener("pointerdown", clear);
  }, [active]);
  const fade = (visible: boolean) => ({ opacity: visible ? 1 : 0.16, transition: "opacity 160ms ease-out" });

  const activeNode = arch.nodes.find((n) => n.id === active);
  const connected = new Set<string>();
  if (active) {
    for (const [a, b] of arch.edges) {
      if (a === active) connected.add(b);
      if (b === active) connected.add(a);
    }
  }

  const edgePath = (a: string, b: string): string => {
    const pa = layout.pos.get(a)!;
    const pb = layout.pos.get(b)!;
    if (!vertical) {
      const back = pb.x < pa.x;
      const same = pa.x === pb.x;
      if (same) {
        const x = pa.x + NODE_W;
        return `M ${x} ${pa.y + NODE_H / 2} C ${x + 36} ${pa.y + NODE_H / 2}, ${x + 36} ${pb.y + NODE_H / 2}, ${x} ${pb.y + NODE_H / 2}`;
      }
      const x1 = back ? pa.x : pa.x + NODE_W;
      const y1 = pa.y + NODE_H / 2;
      const x2 = back ? pb.x + NODE_W : pb.x;
      const y2 = pb.y + NODE_H / 2;
      const dx = Math.max(24, Math.abs(x2 - x1) / 2) * (back ? -1 : 1);
      return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
    }
    const back = pb.y < pa.y;
    const same = pa.y === pb.y;
    if (same) {
      const y = pa.y + NODE_H;
      return `M ${pa.x + NODE_W / 2} ${y} C ${pa.x + NODE_W / 2} ${y + 30}, ${pb.x + NODE_W / 2} ${y + 30}, ${pb.x + NODE_W / 2} ${y}`;
    }
    const x1 = pa.x + NODE_W / 2;
    const y1 = back ? pa.y : pa.y + NODE_H;
    const x2 = pb.x + NODE_W / 2;
    const y2 = back ? pb.y + NODE_H : pb.y;
    const dy = Math.max(18, Math.abs(y2 - y1) / 2) * (back ? -1 : 1);
    return `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`;
  };

  return (
    <div data-lane={lane} ref={wrapRef}>
      <div className="cs-canvas cs-arch">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          width="100%"
          style={{ maxWidth: layout.width }}
          className="mx-auto block h-auto"
          role="group"
          aria-label="Architecture diagram. Hover or tap a component to see why it is there."
        >
          <defs>
            <marker id={`${uid}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--fg)" />
            </marker>
            <marker id={`${uid}-arrow-hot`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--lane)" />
            </marker>
          </defs>
          {arch.edges.map(([a, b], i) => {
            if (!layout.pos.get(a) || !layout.pos.get(b)) return null;
            const hot = active !== null && (a === active || b === active);
            return (
              <path
                key={i}
                d={edgePath(a, b)}
                fill="none"
                stroke={hot ? "var(--lane)" : "var(--fg)"}
                strokeWidth={1.6}
                markerEnd={`url(#${uid}-arrow${hot ? "-hot" : ""})`}
                style={fade(active === null || hot)}
              />
            );
          })}
          {arch.nodes.map((n) => {
            const p = layout.pos.get(n.id)!;
            const lines = wrap(n.label);
            const isActive = n.id === active;
            const visible = active === null || isActive || connected.has(n.id);
            return (
              <g
                key={n.id}
                transform={`translate(${p.x} ${p.y})`}
                tabIndex={0}
                role="button"
                aria-label={`${n.label}. ${n.why}`}
                aria-pressed={isActive}
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(n.id)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                onClick={() => setActive((cur) => (cur === n.id ? null : n.id))}
                onFocus={() => setActive(n.id)}
                onBlur={() => setActive(null)}
                className="cs-arch-node"
                style={fade(visible)}
              >
                <rect
                  width={NODE_W}
                  height={NODE_H}
                  rx={14}
                  fill="var(--bg-elev)"
                  stroke={isActive ? "var(--lane)" : "var(--fg)"}
                  strokeWidth={isActive ? 2.6 : 1.5}
                />
                {lines.map((l, i) => (
                  <text
                    key={i}
                    x={14}
                    y={NODE_H / 2 + 5 - ((lines.length - 1) * 17) / 2 + i * 17}
                    fontFamily="var(--font-heading)"
                    fontSize={15}
                    fontWeight={700}
                    fill="var(--fg-strong)"
                  >
                    {l}
                  </text>
                ))}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="cs-why cs-why-arch" aria-live="polite">
        <span className="cs-why-mark" aria-hidden="true" />
        <p key={active ?? "rest"} className="cs-why-text">
          {activeNode ? (
            <>
              <b className="cs-why-name">{activeNode.label}.</b> {activeNode.why}
            </>
          ) : (
            <span className="cs-why-rest">Hover or tap a component to see the reason it is there.</span>
          )}
        </p>
      </div>
    </div>
  );
}
