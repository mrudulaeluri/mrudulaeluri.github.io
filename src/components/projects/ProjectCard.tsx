"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import { motion } from "framer-motion";
import type { Project } from "@/data/projects";
import type { LaneId } from "@/data/lanes";
import { laneById } from "@/data/lanes";
import { hasCodeLinks } from "@/lib/projects";
import { LaneDots, StatusBadge, TechTags } from "@/components/ui/Badges";
import { SimCanvas } from "@/components/sims/SimCanvas";
import { simTitles } from "@/components/sims/registry";

function projectHref(p: Project, lane?: LaneId) {
  return lane ? `/projects/${p.slug}?lane=${lane}` : `/projects/${p.slug}`;
}

export function CardLinks({ p }: { p: Project }) {
  if (!hasCodeLinks(p)) return null;
  return (
    <div className="relative z-10 flex items-center gap-3 font-mono text-xs">
      {p.repo && (
        <a href={p.repo} target="_blank" rel="noreferrer" className="text-muted underline decoration-line-strong underline-offset-4 hover:text-fg">
          GitHub
        </a>
      )}
      {p.live && (
        <a href={p.live} target="_blank" rel="noreferrer" className="text-muted underline decoration-line-strong underline-offset-4 hover:text-fg">
          Live
        </a>
      )}
    </div>
  );
}

const cardMotion = {
  layout: true,
  initial: { opacity: 0, scale: 0.98 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.98 },
  transition: { duration: 0.28, ease: [0.25, 1, 0.5, 1] as const },
};

export function ProjectCard({
  p,
  lane,
  vt = true,
}: {
  p: Project;
  lane?: LaneId;
  /** Whether this card owns the shared view-transition name for the project. */
  vt?: boolean;
}) {
  const Title = (
    <Link href={projectHref(p, lane)} className="after:absolute after:inset-0 after:rounded-[var(--radius-card)]">
      {p.name}
    </Link>
  );
  return (
    <motion.article {...cardMotion} className="card group relative flex flex-col gap-3 p-5" data-lane={p.lanes[0]}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <LaneDots lanes={p.lanes} />
          <StatusBadge status={p.status} />
        </div>
        <span className="font-mono text-xs text-muted">{p.year}</span>
      </div>
      <h3 className="text-lg font-semibold leading-snug transition-colors group-hover:text-accent">
        {vt ? <ViewTransition name={`project-${p.slug}`}>{Title}</ViewTransition> : Title}
      </h3>
      <p className="text-sm leading-relaxed text-muted">{p.hook}</p>
      <div className="mt-auto flex flex-col gap-3 pt-1">
        <TechTags stack={p.stack} limit={5} />
        <div className="flex items-center justify-between">
          <CardLinks p={p} />
          <span className="ml-auto font-mono text-xs text-muted transition-colors group-hover:text-accent">
            case study {"->"}
          </span>
        </div>
      </div>
    </motion.article>
  );
}

export function FlagshipCard({ p, lane, vt = true }: { p: Project; lane?: LaneId; vt?: boolean }) {
  const laneInfo = laneById[p.flagshipOf ?? p.lanes[0]];
  const Title = (
    <Link href={projectHref(p, lane)} className="after:absolute after:inset-0 after:rounded-[var(--radius-card)]">
      {p.name}
    </Link>
  );
  return (
    <motion.article
      {...cardMotion}
      className="card group relative grid overflow-hidden md:grid-cols-[1.05fr_1fr]"
      data-lane={p.flagshipOf ?? p.lanes[0]}
    >
      <div className="flex flex-col gap-3 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="chip gap-1.5 px-2 py-0.5 text-[11px]" data-active="true">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--lane)" }} aria-hidden="true" />
            flagship · {laneInfo.short}
          </span>
          <StatusBadge status={p.status} />
          <span className="font-mono text-xs text-muted">{p.year}</span>
        </div>
        <h3 className="text-2xl font-bold leading-tight transition-colors group-hover:text-accent sm:text-[1.7rem]">
          {vt ? <ViewTransition name={`project-${p.slug}`}>{Title}</ViewTransition> : Title}
        </h3>
        <p className="text-base leading-relaxed text-muted">{p.hook}</p>
        <div className="mt-auto flex flex-col gap-3 pt-2">
          <div className="flex items-center gap-2">
            <LaneDots lanes={p.lanes} />
            <TechTags stack={p.stack} limit={6} />
          </div>
          <div className="flex items-center justify-between">
            <CardLinks p={p} />
            <span className="ml-auto font-mono text-xs text-muted transition-colors group-hover:text-accent">
              read the case study {"->"}
            </span>
          </div>
        </div>
      </div>
      <div className="relative min-h-[220px] border-t border-line md:border-l md:border-t-0">
        {p.sim && <SimCanvas id={p.sim} lane={p.flagshipOf ?? p.lanes[0]} title={simTitles[p.sim]} />}
      </div>
    </motion.article>
  );
}
