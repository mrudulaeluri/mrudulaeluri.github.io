"use client";

import { lanes } from "@/data/lanes";
import { laneCounts, visibleProjects } from "@/lib/projects";
import { useUI, type LaneFilter } from "@/components/providers/UIProvider";
import { LaneIcon } from "@/components/ui/LaneIcon";

/**
 * Lane filter tiles: a 5 x 2 grid on desktop, two columns on tablet, a
 * horizontal scroll strip on phones. The active tile fills with its lane color.
 */
export function LaneTiles() {
  const { lane, setLane, skillFilter } = useUI();
  const select = (l: LaneFilter) => setLane(l);
  const all = { id: "all" as const, name: "All lanes", short: "All", count: visibleProjects.length };

  return (
    <div
      role="group"
      aria-label="Filter projects by lane"
      className="-mx-4 flex snap-x gap-2.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <button
        type="button"
        className="tile snap-start"
        data-lane="accent"
        aria-pressed={lane === "all" && !skillFilter}
        onClick={() => select("all")}
      >
        <span className="flex items-center justify-between">
          <LaneIcon lane="all" />
          <span className="tile-muted font-mono text-xs text-muted">{all.count}</span>
        </span>
        <span className="font-heading text-sm font-semibold">{all.name}</span>
      </button>
      {lanes.map((l) => (
        <button key={l.id} type="button" className="tile snap-start" data-lane={l.id} aria-pressed={lane === l.id} onClick={() => select(l.id)}>
          <span className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ background: lane === l.id ? "var(--lane-ink)" : "var(--lane)" }} aria-hidden="true" />
              <LaneIcon lane={l.id} />
            </span>
            <span className="tile-muted font-mono text-xs text-muted">{laneCounts[l.id]}</span>
          </span>
          <span className="font-heading text-sm font-semibold leading-tight">{l.name}</span>
        </button>
      ))}
    </div>
  );
}
