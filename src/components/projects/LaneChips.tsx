"use client";

import { lanes } from "@/data/lanes";
import { laneCounts, visibleProjects } from "@/lib/projects";
import { useUI, type LaneFilter } from "@/components/providers/UIProvider";

export function LaneChips() {
  const { lane, setLane } = useUI();
  const select = (l: LaneFilter) => setLane(l);
  return (
    <div role="group" aria-label="Filter projects by lane" className="flex flex-wrap gap-2">
      <button type="button" className="chip" aria-pressed={lane === "all"} onClick={() => select("all")}>
        All
        <span className="text-muted">{visibleProjects.length}</span>
      </button>
      {lanes.map((l) => (
        <button
          key={l.id}
          type="button"
          className="chip"
          data-lane={l.id}
          aria-pressed={lane === l.id}
          onClick={() => select(l.id)}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--lane)" }} aria-hidden="true" />
          {l.short}
          <span className="text-muted">{laneCounts[l.id]}</span>
        </button>
      ))}
    </div>
  );
}
