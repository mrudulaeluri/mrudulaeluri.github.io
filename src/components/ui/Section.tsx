"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { sectionById, sections } from "@/data/sections";
import { usePrefersReducedMotion } from "@/lib/hooks";

/**
 * A numbered home-page section. Tone alternates automatically by position so
 * each new section reads as a new sheet, and the lane-colored rule draws in on scroll.
 */
export function Section({
  id,
  intro,
  children,
  className = "",
  headerExtra,
}: {
  id: string;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
  headerExtra?: ReactNode;
}) {
  const def = sectionById[id];
  const index = sections.findIndex((s) => s.id === id);
  const raised = index % 2 === 1;
  const reduced = usePrefersReducedMotion();

  return (
    <section
      id={id}
      data-section={id}
      data-lane={def?.lane ?? "accent"}
      className={`scroll-mt-20 ${raised ? "tone-raised" : "tone-base"} ${className}`}
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <header className="mb-10 sm:mb-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="display text-4xl sm:text-5xl lg:text-6xl">
              <span className="font-mono text-base font-medium tracking-[0.08em] sm:text-lg" style={{ color: "var(--lane)" }}>
                {def?.num}
              </span>
              <span className="mx-3 text-muted/60 sm:mx-4" aria-hidden="true">
                /
              </span>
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
          {intro && <div className="mt-5 max-w-2xl text-base leading-relaxed text-muted">{intro}</div>}
        </header>
        {children}
      </div>
    </section>
  );
}
