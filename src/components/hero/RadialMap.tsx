"use client";

import { lanes } from "@/data/lanes";
import { laneCounts } from "@/lib/projects";
import { useUI } from "@/components/providers/UIProvider";

/**
 * Mobile version of the map: a simple radial diagram with no animation loop.
 */
export function RadialMap() {
  const { focusLane } = useUI();
  const size = 320;
  const c = size / 2;
  const R = 112;

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="h-auto w-full max-w-[360px]"
      role="group"
      aria-label="Systems map. Tap a lane to filter the Project Lab."
    >
      <circle cx={c} cy={c} r={R} fill="none" stroke="var(--line)" strokeDasharray="3 6" />
      {lanes.map((l, i) => {
        const a = -Math.PI / 2 + (i / lanes.length) * Math.PI * 2;
        const x = c + Math.cos(a) * R;
        const y = c + Math.sin(a) * R;
        return <line key={l.id} x1={c} y1={c} x2={x} y2={y} stroke="var(--line)" strokeWidth={1} />;
      })}
      <circle cx={c} cy={c} r={20} fill="var(--bg-elev)" stroke="var(--accent)" strokeWidth={1.5} />
      <text
        x={c}
        y={c + 1}
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="var(--font-mono)"
        fontSize={11}
        fontWeight={500}
        fill="var(--accent)"
      >
        ME
      </text>
      {lanes.map((l, i) => {
        const a = -Math.PI / 2 + (i / lanes.length) * Math.PI * 2;
        const x = c + Math.cos(a) * R;
        const y = c + Math.sin(a) * R;
        const lx = c + Math.cos(a) * (R + 34);
        const ly = c + Math.sin(a) * (R + 34);
        const anchor = Math.abs(Math.cos(a)) < 0.3 ? "middle" : Math.cos(a) > 0 ? "start" : "end";
        return (
          <g
            key={l.id}
            data-lane={l.id}
            role="button"
            tabIndex={0}
            aria-label={`${l.name}, ${laneCounts[l.id]} projects. Filter the Project Lab.`}
            onClick={() => focusLane(l.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                focusLane(l.id);
              }
            }}
            className="cursor-pointer outline-none focus-visible:[&>circle]:stroke-[3]"
          >
            <circle cx={x} cy={y} r={17} fill="var(--bg-elev)" stroke="var(--lane)" strokeWidth={1.5} />
            <text
              x={x}
              y={y + 1}
              textAnchor="middle"
              dominantBaseline="middle"
              fontFamily="var(--font-heading)"
              fontSize={12}
              fontWeight={700}
              fill="var(--lane)"
            >
              {laneCounts[l.id]}
            </text>
            <text
              x={lx}
              y={ly}
              textAnchor={anchor}
              dominantBaseline="middle"
              fontFamily="var(--font-mono)"
              fontSize={9.5}
              fill="var(--fg)"
            >
              {l.short}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
