"use client";

import { useUI } from "@/components/providers/UIProvider";
import { Hero } from "@/components/hero/Hero";
import { BootSequence } from "@/components/hero/BootSequence";
import { Experience } from "./Experience";
import { ProjectLab } from "@/components/projects/ProjectLab";
import { Writing } from "./Writing";
import { BeyondCode } from "./BeyondCode";
import { Contact } from "./Contact";
import { RecruiterView } from "./RecruiterView";
import { Suspense, type ReactNode } from "react";

export function HomeContent({ heatmap, skills }: { heatmap?: ReactNode; skills?: ReactNode }) {
  const { recruiterMode } = useUI();
  if (recruiterMode) return <RecruiterView />;
  return (
    <>
      <BootSequence />
      <Hero />
      {/* Each section is its own Suspense boundary so React hydrates the page in small slices. */}
      <Suspense>
        <Experience />
      </Suspense>
      <Suspense>{skills}</Suspense>
      <Suspense>
        <ProjectLab />
      </Suspense>
      <Suspense>
        <Writing />
        <BeyondCode heatmap={heatmap} />
        <Contact />
      </Suspense>
    </>
  );
}
