"use client";

import { useEffect, useState } from "react";
import { visibleProjects } from "@/lib/projects";
import { lanes } from "@/data/lanes";

const KEY = "me-booted";

const LINES = [
  "> sys.map boot",
  `  mount lanes ........ ${lanes.length} ok`,
  `  link projects ...... ${visibleProjects.length} ok`,
  "  route packets ...... ok",
  "  calibrate grid ..... ok",
  "> ready",
];

/**
 * A short boot intro on the very first visit. Skippable, never repeated,
 * and skipped entirely when the system prefers reduced motion.
 */
export function BootSequence() {
  const [show, setShow] = useState(false);
  const [count, setCount] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY)) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        localStorage.setItem(KEY, "1");
        return;
      }
      localStorage.setItem(KEY, "1");
    } catch {
      return;
    }
    setShow(true);
  }, []);

  useEffect(() => {
    if (!show) return;
    let i = 0;
    const tick = window.setInterval(() => {
      i += 1;
      setCount(i);
      if (i >= LINES.length) window.clearInterval(tick);
    }, 110);
    const leave = window.setTimeout(() => setLeaving(true), 110 * LINES.length + 220);
    const done = window.setTimeout(() => setShow(false), 110 * LINES.length + 420);
    const skip = () => {
      setLeaving(true);
      window.setTimeout(() => setShow(false), 160);
    };
    window.addEventListener("keydown", skip, { once: true });
    window.addEventListener("pointerdown", skip, { once: true });
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(leave);
      window.clearTimeout(done);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [show]);

  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-bg transition-opacity duration-200"
      style={{ opacity: leaving ? 0 : 1 }}
      aria-hidden="true"
    >
      <pre className="m-0 font-mono text-sm leading-6 text-fg sm:text-base">
        {LINES.slice(0, count).map((l, i) => (
          <div key={i} className={l.startsWith(">") ? "text-accent" : "text-muted"}>
            {l}
          </div>
        ))}
        <span className="inline-block h-4 w-2 animate-pulse bg-accent align-middle" />
      </pre>
      <button
        type="button"
        onClick={() => setLeaving(true)}
        className="absolute bottom-6 right-6 font-mono text-xs text-muted hover:text-fg"
      >
        skip
      </button>
    </div>
  );
}
