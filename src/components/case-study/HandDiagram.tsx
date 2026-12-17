"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Architecture } from "@/data/types";
import type { Tone } from "@/data/lanes";
import { useSize } from "@/lib/hooks";

/**
 * An architecture diagram drawn by hand: boxes, wires and labels placed for a desktop
 * and a phone layout. Hovering, focusing or tapping a box lights what it connects to and
 * shows its reason from the project data. Each project that has one keeps its layouts in
 * ./diagrams.
 */

export type Look = "tint" | "strip" | "key" | "shard" | "dashed" | "plain";

export interface Box {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  look: Look;
  /** Title lines. Defaults to the label from the data. */
  title?: string[];
  /** Mono detail lines under the header strip. */
  detail?: string[];
  /** The architecture node whose label and reason the box shows. Defaults to the box id. */
  node?: string;
  /** A CSS color that replaces the lane color for a key box, as when branches are colored apart. */
  tone?: string;
}

export interface Wire {
  id: string;
  d: string;
  kind: "ink" | "lane" | "dashed";
  /** A CSS color for the wire and its arrow, in place of the ink or lane color. */
  tone?: string;
}

export interface Label {
  x: number;
  y: number;
  lines: string[];
  anchor?: "start" | "end" | "middle";
  lane?: boolean;
  mono?: boolean;
  /** A CSS color for the text, in place of the ink or lane color. */
  tone?: string;
  /** The wires or boxes that light it. */
  of: string[];
}

export interface Layout {
  /** Size of the labels outside the boxes. */
  label: number;
  w: number;
  h: number;
  /** Where the drawing starts, so the space above the first box stays small. */
  top: number;
  frame: { x: number; y: number; w: number; h: number };
  frameLabels: Label[];
  boxes: Box[];
  wires: Wire[];
  labels: Label[];
}

/** The hand-drawn diagram of one project. */
export interface HandSpec {
  desktop: Layout;
  mobile: Layout;
  /** What stays lit while each box is active. Everything else fades. */
  lights: Record<string, string[]>;
  /** The whole diagram described in words, for screen readers. */
  ariaLabel: string;
}

export const STRIP = 34;

/** A rectangle with only its top corners rounded, for the header strip. */
function topRounded(w: number, h: number, r: number) {
  return `M 0 ${h} V ${r} Q 0 0 ${r} 0 H ${w - r} Q ${w} 0 ${w} ${r} V ${h} Z`;
}

export function HandDiagram({ spec, arch, lane }: { spec: HandSpec; arch: Architecture; lane: Tone }) {
  const [active, setActive] = useState<string | null>(null);
  const uid = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const { width } = useSize(wrapRef);
  const L = width > 0 && width < 600 ? spec.mobile : spec.desktop;
  const node = (id: string) => arch.nodes.find((n) => n.id === id);
  const boxNode = (id: string) => node(L.boxes.find((b) => b.id === id)?.node ?? id);
  const activeNode = active ? boxNode(active) : undefined;
  const lit = new Set(active ? (spec.lights[active] ?? [active]) : []);
  const on = (id: string) => active === null || lit.has(id);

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

  const text = (l: Label, key: string) => (
    <text
      key={key}
      x={l.x}
      y={l.y}
      textAnchor={l.anchor ?? "start"}
      fontFamily="var(--font-body)"
      fontSize={L.label}
      fontWeight={400}
      fill={l.tone ?? (l.lane ? "var(--lane)" : "var(--fg)")}
      style={fade(l.of.some(on))}
    >
      {l.lines.map((line, i) => (
        <tspan key={i} x={l.x} dy={i === 0 ? 0 : L.label + 3}>
          {line}
        </tspan>
      ))}
    </text>
  );

  // Lit wires draw last, so a highlighted path is never hidden under a faded one.
  const tones = [...new Set(L.wires.flatMap((w) => (w.tone ? [w.tone] : [])))];
  const wires = [...L.wires].sort((a, b) => Number(active !== null && lit.has(a.id)) - Number(active !== null && lit.has(b.id)));

  return (
    <div data-lane={lane} ref={wrapRef}>
      <div className="cs-canvas cs-arch">
        <svg
          ref={svgRef}
          viewBox={`0 ${L.top} ${L.w} ${L.h - L.top}`}
          width="100%"
          style={{ maxWidth: L.w }}
          className="mx-auto block h-auto"
          role="group"
          aria-label={spec.ariaLabel}
        >
          <defs>
            <marker id={`${uid}-ink`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--fg)" />
            </marker>
            <marker id={`${uid}-lane`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--lane)" />
            </marker>
            {tones.map((t, i) => (
              <marker key={t} id={`${uid}-t${i}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill={t} />
              </marker>
            ))}
          </defs>

          <g style={fade(on("frame"))}>
            <rect
              x={L.frame.x}
              y={L.frame.y}
              width={L.frame.w}
              height={L.frame.h}
              rx={16}
              fill="none"
              stroke="var(--fg)"
              strokeWidth={1.5}
              strokeDasharray="1.5 4"
              strokeLinecap="round"
            />
            {L.frameLabels.map((l, i) => text(l, `f${i}`))}
          </g>

          {wires.map((w) => (
            <path
              key={w.id}
              d={w.d}
              fill="none"
              stroke={w.tone ?? (w.kind === "lane" ? "var(--lane)" : "var(--fg)")}
              strokeWidth={1.6}
              strokeDasharray={w.kind === "dashed" ? "5 4" : undefined}
              strokeLinejoin="round"
              markerEnd={`url(#${uid}-${w.tone ? `t${tones.indexOf(w.tone)}` : w.kind === "lane" ? "lane" : "ink"})`}
              style={fade(on(w.id))}
            />
          ))}

          {L.labels.map((l, i) => text(l, `l${i}`))}

          {L.boxes.map((b) => {
            const n = node(b.node ?? b.id);
            if (!n) return null;
            const isActive = b.id === active;
            const title = b.title ?? [n.label];
            const hasStrip = b.look === "strip" || b.look === "key" || b.look === "shard";
            const stripFill =
              b.look === "key" ? (b.tone ?? "var(--lane)") : b.look === "shard" ? "var(--arch-shard)" : b.look === "strip" ? "var(--arch-strip)" : undefined;
            const titleFill = b.look === "key" ? "var(--lane-ink)" : "var(--fg-strong)";
            // Titles sit in the header strip when there is one, otherwise centred in the box.
            const titleTop = hasStrip ? STRIP / 2 - ((title.length - 1) * 17) / 2 + 5 : b.h / 2 - ((title.length - 1) * 17) / 2 + 5;
            return (
              <g
                key={b.id}
                transform={`translate(${b.x} ${b.y})`}
                tabIndex={0}
                role="button"
                aria-label={`${n.label}. ${n.why}`}
                aria-pressed={isActive}
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(b.id)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                onClick={() => setActive((a) => (a === b.id ? null : b.id))}
                onFocus={() => setActive(b.id)}
                onBlur={() => setActive(null)}
                className="cs-arch-node"
                style={fade(on(b.id))}
              >
                <rect
                  width={b.w}
                  height={b.h}
                  rx={14}
                  fill={b.look === "tint" ? "var(--arch-tint)" : "var(--bg-elev)"}
                  stroke="none"
                />
                {stripFill && <path d={topRounded(b.w, STRIP, 14)} fill={stripFill} />}
                {hasStrip && <line x1={0} x2={b.w} y1={STRIP} y2={STRIP} stroke="var(--fg)" strokeWidth={1} />}
                <rect
                  width={b.w}
                  height={b.h}
                  rx={14}
                  fill="none"
                  stroke={isActive ? "var(--lane)" : "var(--fg)"}
                  strokeWidth={isActive ? 2.6 : 1.5}
                  strokeDasharray={b.look === "dashed" && !isActive ? "5 4" : undefined}
                />
                {title.map((t, i) => (
                  <text
                    key={t}
                    x={14}
                    y={titleTop + i * 17}
                    fontFamily="var(--font-heading)"
                    fontSize={15}
                    fontWeight={700}
                    fill={titleFill}
                  >
                    {t}
                  </text>
                ))}
                {b.detail?.map((t, i) => (
                  <text key={t} x={14} y={STRIP + 21 + i * (L.label + 4)} fontFamily="var(--font-body)" fontSize={L.label} fill="var(--fg)">
                    {t}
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
