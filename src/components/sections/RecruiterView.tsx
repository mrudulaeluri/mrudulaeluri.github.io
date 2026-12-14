"use client";

import { useUI } from "@/components/providers/UIProvider";
import { ResumeDocument } from "@/components/resume/ResumeDocument";

/** The 30-second view: the resume itself, shown in place of the home page. */
export function RecruiterView() {
  const { setRecruiterMode } = useUI();
  return (
    <ResumeDocument label="30-second view · resume">
      <button type="button" className="chip print-hidden mt-10" onClick={() => setRecruiterMode(false)}>
        back to the full site
      </button>
    </ResumeDocument>
  );
}
