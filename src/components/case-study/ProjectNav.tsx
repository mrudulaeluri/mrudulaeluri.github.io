"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { laneById, type LaneId, type Tone } from "@/data/lanes";
import type { Project } from "@/data/projects";
import { laneNeighbors } from "@/lib/projects";
import { Arrow } from "./LaneRows";

function NavInner({ p, tone }: { p: Project; tone?: Tone }) {
  const params = useSearchParams();
  const param = params.get("lane") as LaneId | null;
  // Without a lane in the link, a flagship shows the lane it leads.
  const laneId: LaneId = param && p.lanes.includes(param) ? param : (p.flagshipOf ?? p.lanes[0]);
  const lane = laneById[laneId];
  const { prev, next } = laneNeighbors(p.slug, laneId);
  // A lane with only this project has nowhere to go, so the section is left out.
  if (!prev && !next) return null;
  return (
    <nav aria-label={`Other projects in ${lane.name}`} className="cs-more" data-lane={tone ?? laneId}>
      <div className="cs-more-head">
        <h2 className="cs-h2">More from this lane</h2>
      </div>
      <div className="cs-more-grid">
        {prev && (
          <Link href={`/projects/${prev.slug}?lane=${laneId}`} className="cs-card cs-lift cs-nextprev">
            <span className="cs-np-label">
              <span className="cs-circle">
                <Arrow left />
              </span>
              Previous project
            </span>
            <span className="cs-np-name">{prev.name}</span>
            <span className="cs-np-hook">{prev.hook}</span>
          </Link>
        )}
        {next && (
          <Link href={`/projects/${next.slug}?lane=${laneId}`} className="cs-card cs-lift cs-nextprev is-next">
            <span className="cs-np-label">
              Next project
              <span className="cs-circle">
                <Arrow />
              </span>
            </span>
            <span className="cs-np-name">{next.name}</span>
            <span className="cs-np-hook">{next.hook}</span>
          </Link>
        )}
      </div>
    </nav>
  );
}

export function ProjectNav({ p, tone }: { p: Project; tone?: Tone }) {
  return (
    <Suspense fallback={null}>
      <NavInner p={p} tone={tone} />
    </Suspense>
  );
}
