"use client";

import { lanes } from "@/data/lanes";
import { laneCounts, visibleProjects } from "@/lib/projects";
import { useUI } from "@/components/providers/UIProvider";

/**
 * Phone version of the Systems Map: a static radial diagram with the project
 * count at the centre and no animation loop. Tapping a lane filters the grid.
 */
export function RadialMap() {
  const { lane, focusLane } = useUI();
  const size = 320;
  const c = size / 2;
  const R = 112;
  const hub = 34;

  return (
    <svg
      viewBox={`-44 0 ${size + 88} ${size}`}
      className="h-auto w-full max-w-[360px]"
      role="group"
      aria-label="Systems map. Tap a lane to filter the projects."
    >
      <circle cx={c} cy={c} r={R} fill="none" stroke="var(--line)" strokeDasharray="3 6" />
      {lanes.map((l, i) => {
        const a = -Math.PI / 2 + (i / lanes.length) * Math.PI * 2;
        const x = c + Math.cos(a) * R;
        const y = c + Math.sin(a) * R;
        return <line key={l.id} x1={c} y1={c} x2={x} y2={y} stroke="var(--line)" strokeWidth={1} />;
      })}
      <g
        role="button"
        tabIndex={0}
        aria-label={`${visibleProjects.length} projects. Show the top projects.`}
        onClick={() => focusLane("all")}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            focusLane("all");
          }
        }}
        className="cursor-pointer outline-none focus-visible:[&>circle]:stroke-[3]"
      >
        <circle cx={c} cy={c} r={hub} fill="var(--bg-elev)" stroke="var(--accent)" strokeWidth={1.5} />
        <text x={c} y={c - 3} textAnchor="middle" dominantBaseline="middle" fontFamily="var(--font-heading)" fontSize={17} fontWeight={700} fill="var(--fg)">
          {visibleProjects.length}
        </text>
        <text x={c} y={c + 12} textAnchor="middle" dominantBaseline="middle" fontFamily="var(--font-mono)" fontSize={8} fill="var(--muted)">
          projects
        </text>
      </g>
      {lanes.map((l, i) => {
        const a = -Math.PI / 2 + (i / lanes.length) * Math.PI * 2;
        const x = c + Math.cos(a) * R;
        const y = c + Math.sin(a) * R;
        const lx = c + Math.cos(a) * (R + 34);
        const ly = c + Math.sin(a) * (R + 34);
        const anchor = Math.abs(Math.cos(a)) < 0.3 ? "middle" : Math.cos(a) > 0 ? "start" : "end";
        const active = lane === l.id;
        return (
          <g
            key={l.id}
            data-lane={l.id}
            role="button"
            tabIndex={0}
            aria-pressed={active}
            aria-label={`${l.name}, ${laneCounts[l.id]} projects. Filter the projects.`}
            onClick={() => focusLane(l.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                focusLane(l.id);
              }
            }}
            className="cursor-pointer outline-none focus-visible:[&>circle]:stroke-[3]"
          >
            {active && <circle cx={x} cy={y} r={23} fill="none" stroke="var(--lane)" strokeWidth={1} strokeDasharray="2 4" />}
            <circle cx={x} cy={y} r={17} fill={active ? "var(--lane)" : "var(--bg-elev)"} stroke="var(--lane)" strokeWidth={1.5} />
            <text
              x={x}
              y={y + 1}
              textAnchor="middle"
              dominantBaseline="middle"
              fontFamily="var(--font-heading)"
              fontSize={12}
              fontWeight={700}
              fill={active ? "var(--lane-ink)" : "var(--lane)"}
            >
              {laneCounts[l.id]}
            </text>
            <text x={lx} y={ly} textAnchor={anchor} dominantBaseline="middle" fontFamily="var(--font-mono)" fontSize={9.5} fill="var(--fg)">
              {l.short}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
