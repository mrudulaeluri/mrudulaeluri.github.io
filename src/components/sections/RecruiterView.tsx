"use client";

import { useEffect } from "react";
import { useUI } from "@/components/providers/UIProvider";
import { ResumeDocument } from "@/components/resume/ResumeDocument";

/** The 30-second view: the resume itself, shown in place of the home page. */
export function RecruiterView() {
  const { setRecruiterMode, paletteOpen, shortcutsOpen } = useUI();

  // Esc leaves the view, unless it is closing the search or the shortcuts list.
  useEffect(() => {
    if (paletteOpen || shortcutsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setRecruiterMode(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paletteOpen, shortcutsOpen, setRecruiterMode]);

  return (
    <ResumeDocument label="30-second view · resume">
      <button type="button" className="rs-back print-hidden" onClick={() => setRecruiterMode(false)}>
        <span className="rs-back-mark" aria-hidden="true">
          ME
        </span>
        <span className="rs-back-text">back to the full site</span>
        <kbd aria-hidden="true">esc</kbd>
      </button>
    </ResumeDocument>
  );
}
