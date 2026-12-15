"use client";

import { useUI } from "@/components/providers/UIProvider";
import { Hero } from "@/components/hero/Hero";
import { BootSequence } from "@/components/hero/BootSequence";
import { Experience } from "./Experience";
import { ProjectLab } from "@/components/projects/ProjectLab";
import { BeyondCode } from "./BeyondCode";
import { Contact } from "./Contact";
import { RecruiterView } from "./RecruiterView";
import { SectionFade } from "@/components/ui/SectionFade";
import { Suspense, useLayoutEffect, useRef, type ReactNode } from "react";

export function HomeContent({ skills }: { skills?: ReactNode }) {
  const { recruiterMode, takePendingSection } = useUI();
  const lastMode = useRef(recruiterMode);

  // Switching between the full site and the 30-second view swaps the whole page, so the old
  // scroll position means nothing. Start the new view at the top, unless a section link
  // asked for somewhere specific on the way back to the full site.
  useLayoutEffect(() => {
    // Only on an actual switch, never on mount (where the router may be scrolling to a hash).
    if (lastMode.current === recruiterMode) return;
    lastMode.current = recruiterMode;
    const target = recruiterMode ? null : takePendingSection();
    const el = target ? document.getElementById(target) : null;
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [recruiterMode, takePendingSection]);

  if (recruiterMode) return <RecruiterView />;
  return (
    <>
      <BootSequence />
      <SectionFade />
      {/* The hero is the page's first sheet, so it takes part in the section focus fade. */}
      <div className="relative">
        <Hero />
        <div className="section-leave" aria-hidden="true">
          <div suppressHydrationWarning />
        </div>
      </div>
      {/* Each section is its own Suspense boundary so React hydrates the page in small slices. */}
      <Suspense>
        <Experience />
      </Suspense>
      <Suspense>{skills}</Suspense>
      <Suspense>
        <ProjectLab />
      </Suspense>
      <Suspense>
        <BeyondCode />
        <Contact />
      </Suspense>
    </>
  );
}
