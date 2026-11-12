"use client";

import { laneById } from "@/data/lanes";
import { featuredProjects, laneView, projectUsesSkill, projectsUsingSkill, skillByName, visibleProjects } from "@/lib/projects";
import { useUI } from "@/components/providers/UIProvider";
import { Section } from "@/components/ui/Section";
import dynamic from "next/dynamic";
import { LaneTiles } from "./LaneTiles";
import { RadialMap } from "./RadialMap";

const SystemsMap = dynamic(() => import("./SystemsMap").then((m) => m.SystemsMap), {
  ssr: false,
  loading: () => <div className="h-[480px] w-full xl:h-[540px]" aria-hidden="true" />,
});
import { FlagshipCard, ProjectCard } from "./ProjectCard";

/**
 * The project grid. Filter changes run inside a native View Transition (see
 * UIProvider), so cards morph between layouts without per-card animation code.
 */
export function ProjectLab() {
  const { lane, setLane, skillFilter, setSkillFilter, skillHighlight } = useUI();
  const featured = featuredProjects();
  const featuredSlugs = new Set(featured.map((p) => p.slug));
  const view = lane === "all" ? null : laneView(lane);
  const laneInfo = lane === "all" ? null : laneById[lane];
  const skill = skillFilter ? skillByName(skillFilter) : undefined;
  const skillProjects = skill ? projectsUsingSkill(skill) : [];
  const hi = skillHighlight ? skillByName(skillHighlight) : undefined;
  const lit = (slug: string) => Boolean(hi && projectUsesSkill(visibleProjects.find((p) => p.slug === slug)!, hi));

  return (
    <Section id="projects" intro="Nine lanes, one flagship each. Pick a lane to see its flagship first, or browse everything.">
      {/* The Systems Map: a canvas on tablets and up, a static radial SVG on phones. */}
      <div className="mb-6 hidden md:block">
        <SystemsMap />
      </div>
      <div className="mb-6 flex justify-center md:hidden">
        <RadialMap />
      </div>
      <div className="mb-8">
        <LaneTiles />
      </div>

      {skill && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-l-2 border-accent pl-4" style={{ viewTransitionName: "lab-head" }}>
          <div>
            <h3 className="font-heading text-lg font-bold">
              Projects using <span className="text-accent">{skill.name}</span>
            </h3>
            <p className="text-sm text-muted">
              {skillProjects.length} {skillProjects.length === 1 ? "project" : "projects"}
            </p>
          </div>
          <button type="button" className="chip" onClick={() => setSkillFilter(null)}>
            clear filter
          </button>
        </div>
      )}
      {laneInfo && !skill && (
        <div
          className="mb-5 flex flex-wrap items-center justify-between gap-3 border-l-2 pl-4"
          data-lane={laneInfo.id}
          style={{ borderColor: "var(--lane)", viewTransitionName: "lab-head" }}
        >
          <div>
            <h3 className="font-heading text-lg font-bold">{laneInfo.name}</h3>
            <p className="text-sm text-muted">{laneInfo.blurb}</p>
          </div>
          <button type="button" className="chip" onClick={() => setLane("all")}>
            clear filter
          </button>
        </div>
      )}

      {skill ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skillProjects.map((p) => (
            <ProjectCard key={p.slug} p={p} lit={lit(p.slug)} instance="grid" />
          ))}
        </div>
      ) : lane === "all" ? (
        <>
          <h3 className="section-label mb-3">featured · shipped</h3>
          <div className="mb-10 grid gap-4 md:grid-cols-2">
            {featured.map((p) =>
              p.sim ? (
                <div key={p.slug} className="md:col-span-2">
                  <FlagshipCard p={p} lit={lit(p.slug)} instance="featured" />
                </div>
              ) : (
                <ProjectCard key={p.slug} p={p} lit={lit(p.slug)} instance="featured" />
              ),
            )}
          </div>
          <h3 className="section-label mb-3">all projects · {visibleProjects.length}</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((p) => (
              <ProjectCard key={p.slug} p={p} vt={!featuredSlugs.has(p.slug)} lit={lit(p.slug)} instance="grid" />
            ))}
          </div>
        </>
      ) : (
        <>
          {view?.flagship && (
            <div className="mb-6">
              <FlagshipCard p={view.flagship} lane={lane} lit={lit(view.flagship.slug)} instance="grid" />
            </div>
          )}
          {view && view.supporting.length > 0 && (
            <>
              <h3 className="section-label mb-3">supporting · {view.supporting.length}</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {view.supporting.map((p) => (
                  <ProjectCard key={p.slug} p={p} lane={lane} lit={lit(p.slug)} instance="grid" />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </Section>
  );
}
