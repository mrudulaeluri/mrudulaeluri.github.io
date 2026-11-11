"use client";

import { useUI } from "@/components/providers/UIProvider";
import { Hero } from "@/components/hero/Hero";
import { BootSequence } from "@/components/hero/BootSequence";
import { SignalStrip } from "./SignalStrip";
import { Experience } from "./Experience";
import { ProjectLab } from "@/components/projects/ProjectLab";
import { CurrentlyBuilding } from "./CurrentlyBuilding";
import { Writing } from "./Writing";
import { BeyondCode } from "./BeyondCode";
import { Contact } from "./Contact";
import { RecruiterView } from "./RecruiterView";

export function HomeContent() {
  const { recruiterMode } = useUI();
  if (recruiterMode) return <RecruiterView />;
  return (
    <>
      <BootSequence />
      <Hero />
      <SignalStrip />
      <ProjectLab />
      <CurrentlyBuilding />
      <Experience />
      <Writing />
      <BeyondCode />
      <Contact />
    </>
  );
}
