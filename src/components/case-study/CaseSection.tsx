"use client";

import { useId, useState, type ReactNode } from "react";

/** A section of a project page. The heading is a button that hides or shows what is under it. */
export function CaseSection({ title, marker = false, children }: { title: string; marker?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  const id = useId();
  return (
    <section className="cs-sec" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className={marker ? "cs-h2 cs-h2-big" : "cs-h2"}>
        <button type="button" className="cs-toggle" aria-expanded={open} aria-controls={`${id}-b`} onClick={() => setOpen((o) => !o)}>
          {marker ? <span className="cs-marker">{title}</span> : title}
          <span className="cs-caret" aria-hidden="true">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 6.5 8 10.5 12 6.5" />
            </svg>
          </span>
        </button>
      </h2>
      <div id={`${id}-b`} className="cs-body">
        {open && <div className="cs-reveal">{children}</div>}
      </div>
    </section>
  );
}
