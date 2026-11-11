"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { laneById } from "@/data/lanes";
import { featuredProjects, laneView, visibleProjects } from "@/lib/projects";
import { useUI } from "@/components/providers/UIProvider";
import { LaneChips } from "./LaneChips";
import { FlagshipCard, ProjectCard } from "./ProjectCard";

export function ProjectLab() {
  const { lane, setLane } = useUI();
  const featured = featuredProjects();
  const featuredSlugs = new Set(featured.map((p) => p.slug));
  const view = lane === "all" ? null : laneView(lane);
  const laneInfo = lane === "all" ? null : laneById[lane];

  return (
    <section id="lab" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-20">
      <header className="mb-6 flex flex-col gap-5">
        <div className="max-w-2xl">
          <p className="section-label">project lab</p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Work, by lane</h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Nine lanes, one flagship each. Pick a lane to see its flagship first, or browse everything.
          </p>
        </div>
        <LaneChips />
      </header>

      <LayoutGroup>
        <AnimatePresence mode="popLayout" initial={false}>
          {laneInfo && (
            <motion.div
              key={`head-${laneInfo.id}`}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="mb-5 flex flex-wrap items-center justify-between gap-3 border-l-2 pl-4"
              data-lane={laneInfo.id}
              style={{ borderColor: "var(--lane)" }}
            >
              <div>
                <h3 className="font-heading text-lg font-bold">{laneInfo.name}</h3>
                <p className="text-sm text-muted">{laneInfo.blurb}</p>
              </div>
              <button type="button" className="chip" onClick={() => setLane("all")}>
                clear filter
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {lane === "all" ? (
          <>
            <h3 className="section-label mb-3">featured · shipped</h3>
            <motion.div layout className="mb-10 grid gap-4 md:grid-cols-2">
              <AnimatePresence mode="popLayout" initial={false}>
                {featured.map((p) =>
                  p.sim ? (
                    <div key={p.slug} className="md:col-span-2">
                      <FlagshipCard p={p} />
                    </div>
                  ) : (
                    <ProjectCard key={p.slug} p={p} />
                  ),
                )}
              </AnimatePresence>
            </motion.div>
            <h3 className="section-label mb-3">all projects · {visibleProjects.length}</h3>
            <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {visibleProjects.map((p) => (
                  <ProjectCard key={`grid-${p.slug}`} p={p} vt={!featuredSlugs.has(p.slug)} />
                ))}
              </AnimatePresence>
            </motion.div>
          </>
        ) : (
          <>
            {view?.flagship && (
              <motion.div layout className="mb-6">
                <AnimatePresence mode="popLayout" initial={false}>
                  <FlagshipCard key={`flag-${view.flagship.slug}`} p={view.flagship} lane={lane} />
                </AnimatePresence>
              </motion.div>
            )}
            {view && view.supporting.length > 0 && (
              <>
                <h3 className="section-label mb-3">supporting · {view.supporting.length}</h3>
                <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {view.supporting.map((p) => (
                      <ProjectCard key={`lane-${p.slug}`} p={p} lane={lane} />
                    ))}
                  </AnimatePresence>
                </motion.div>
              </>
            )}
          </>
        )}
      </LayoutGroup>
    </section>
  );
}
