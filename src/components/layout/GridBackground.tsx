"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useUI } from "@/components/providers/UIProvider";
import { usePrefersReducedMotion } from "@/lib/hooks";

const MINOR = 48;

/**
 * The engineering-paper grid behind everything. When the theme flips, the lines
 * redraw themselves from the edges inward, like a plotter re-inking a sheet.
 */
export function GridBackground() {
  const { themeTick, theme } = useUI();
  const reduced = usePrefersReducedMotion();
  const [size, setSize] = useState({ w: 1600, h: 1000 });
  const [redraw, setRedraw] = useState(false);
  const firstTick = useRef(true);

  useEffect(() => {
    const update = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (firstTick.current) {
      firstTick.current = false;
      return;
    }
    if (reduced) return;
    setRedraw(true);
    const t = window.setTimeout(() => setRedraw(false), 450);
    return () => window.clearTimeout(t);
  }, [themeTick, reduced]);

  const lines = useMemo(() => {
    const out: { x1: number; y1: number; x2: number; y2: number; major: boolean; len: number }[] = [];
    const cols = Math.ceil(size.w / MINOR) + 1;
    const rows = Math.ceil(size.h / MINOR) + 1;
    for (let i = 0; i < cols; i++) {
      const x = i * MINOR;
      out.push({ x1: x, y1: 0, x2: x, y2: size.h, major: i % 4 === 0, len: size.h });
    }
    for (let j = 0; j < rows; j++) {
      const y = j * MINOR;
      out.push({ x1: 0, y1: y, x2: size.w, y2: y, major: j % 4 === 0, len: size.w });
    }
    return out;
  }, [size]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${redraw ? "grid-redraw" : ""}`}
    >
      {/* Soft glows for Night Ops. Blueprint shows paper instead. */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: theme === "dark" ? 1 : 0,
          background:
            "radial-gradient(900px 500px at 85% -10%, rgba(34,211,238,0.10), transparent 60%), radial-gradient(700px 500px at -10% 40%, rgba(180,156,255,0.08), transparent 60%), radial-gradient(600px 400px at 60% 110%, rgba(45,212,191,0.06), transparent 60%)",
        }}
      />
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: theme === "light" ? 1 : 0,
          background:
            "radial-gradient(1200px 700px at 50% 0%, rgba(255,255,255,0.7), transparent 70%), linear-gradient(180deg, rgba(30,58,138,0.02), transparent 30%)",
        }}
      />
      <svg
        key={themeTick}
        className="absolute inset-0 h-full w-full"
        width={size.w}
        height={size.h}
        viewBox={`0 0 ${size.w} ${size.h}`}
        preserveAspectRatio="none"
      >
        {lines.map((l, i) => (
          <line
            key={i}
            className="grid-line"
            x1={l.x1}
            y1={l.y1}
            x2={l.x2}
            y2={l.y2}
            stroke={l.major ? "var(--grid-major)" : "var(--grid)"}
            strokeWidth={1}
            style={{ ["--len" as string]: l.len, ["--i" as string]: i % 40 } as React.CSSProperties}
          />
        ))}
      </svg>
      {/* Vignette so content stays readable over the grid. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(1200px 800px at 50% 30%, transparent 40%, color-mix(in oklab, var(--bg) 70%, transparent) 100%)",
        }}
      />
    </div>
  );
}
