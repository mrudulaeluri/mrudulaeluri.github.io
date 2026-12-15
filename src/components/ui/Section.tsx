"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { sectionById, sections } from "@/data/sections";
import { usePrefersReducedMotion } from "@/lib/hooks";

/**
 * A home-page section. Tone alternates automatically by position so each new section reads
 * as a new sheet. The hero above counts as the first sheet on the page background, so the
 * first section here takes the alternate shade. The lane-colored rule draws in on scroll.
 * Every section also carries the wash that SectionFade uses to let it recede while another
 * section is the one in focus.
 */
export function Section({
  id,
  intro,
  children,
  className = "",
  headerExtra,
  introClassName = "",
}: {
  id: string;
  intro?: ReactNode;
  /** Extra classes for the intro line, for a section that only shows it at some widths. */
  introClassName?: string;
  children: ReactNode;
  className?: string;
  headerExtra?: ReactNode;
}) {
  const def = sectionById[id];
  const index = sections.findIndex((s) => s.id === id);
  const raised = index % 2 === 0;
  const reduced = usePrefersReducedMotion();

  return (
    <section
      id={id}
      data-section={id}
      data-lane={def?.lane ?? "accent"}
      className={`relative ${raised ? "tone-raised" : "tone-base"} ${className}`}
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <header className="mb-10 sm:mb-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="section-title text-4xl sm:text-5xl lg:text-6xl">
              {def?.title}
            </h2>
            {headerExtra}
          </div>
          <motion.div
            className="mt-5 h-[3px] origin-left rounded-full"
            style={{ background: "linear-gradient(90deg, var(--lane), color-mix(in oklab, var(--lane) 20%, transparent))" }}
            initial={reduced ? { scaleX: 1 } : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.25, 1, 0.5, 1] }}
            aria-hidden="true"
          />
          {intro && <div className={`mt-5 max-w-2xl text-base leading-relaxed text-muted ${introClassName}`}>{intro}</div>}
        </header>
        {children}
      </div>
      <div className="section-leave" aria-hidden="true">
        <div suppressHydrationWarning />
      </div>
    </section>
  );
}
