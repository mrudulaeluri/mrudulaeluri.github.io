"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { laneById, type LaneId } from "@/data/lanes";
import type { Project } from "@/data/projects";
import { laneNeighbors } from "@/lib/projects";

function NavInner({ p }: { p: Project }) {
  const params = useSearchParams();
  const param = params.get("lane") as LaneId | null;
  const laneId: LaneId = param && p.lanes.includes(param) ? param : p.lanes[0];
  const lane = laneById[laneId];
  const { prev, next } = laneNeighbors(p.slug, laneId);
  return (
    <nav aria-label={`Other projects in ${lane.name}`} className="mt-14 border-t border-line pt-8" data-lane={laneId}>
      <p className="section-label mb-4">
        more in <span style={{ color: "var(--lane)" }}>{lane.name}</span>
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {prev && (
          <Link href={`/projects/${prev.slug}?lane=${laneId}`} className="card group p-4 hover:border-line-strong">
            <span className="font-mono text-xs text-muted">{"<-"} previous</span>
            <span className="mt-1 block font-semibold group-hover:text-accent">{prev.name}</span>
            <span className="mt-1 block text-sm text-muted">{prev.hook}</span>
          </Link>
        )}
        {next && (
          <Link href={`/projects/${next.slug}?lane=${laneId}`} className="card group p-4 text-right hover:border-line-strong sm:col-start-2">
            <span className="font-mono text-xs text-muted">next {"->"}</span>
            <span className="mt-1 block font-semibold group-hover:text-accent">{next.name}</span>
            <span className="mt-1 block text-sm text-muted">{next.hook}</span>
          </Link>
        )}
      </div>
    </nav>
  );
}

export function ProjectNav({ p }: { p: Project }) {
  return (
    <Suspense fallback={<div className="mt-14 h-32" aria-hidden="true" />}>
      <NavInner p={p} />
    </Suspense>
  );
}
