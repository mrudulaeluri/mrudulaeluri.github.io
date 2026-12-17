"use client";

import { useState, type ReactNode } from "react";

const CELL = 12;
const GAP = 3;
const LEFT = 28;
const TOP = 16;

/** Hover tooltip for the heatmap, computed from pointer position instead of one element per day. */
export function HeatmapHover({ weeks, width, height, children }: { weeks: [string, number][][]; width: number; height: number; children: ReactNode }) {
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const sx = width / r.width;
    const x = (e.clientX - r.left) * sx;
    const y = (e.clientY - r.top) * (height / r.height);
    const wi = Math.floor((x - LEFT) / (CELL + GAP));
    const di = Math.floor((y - TOP) / (CELL + GAP));
    const day = weeks[wi]?.[di];
    if (!day) {
      setTip(null);
      return;
    }
    // Tooltip offsets in the element's own CSS pixels, which differ from screen pixels when the page is zoomed.
    const scale = r.width / (e.currentTarget.offsetWidth || r.width) || 1;
    setTip({ x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale, text: `${day[0]}: ${day[1]} contribution${day[1] === 1 ? "" : "s"}` });
  };

  return (
    <div className="relative inline-block" onPointerMove={onMove} onPointerLeave={() => setTip(null)} style={{ width }}>
      {children}
      {tip && (
        <div
          role="status"
          className="pointer-events-none absolute z-10 whitespace-nowrap rounded-md border border-line-strong bg-bg-elev px-2 py-1 font-mono text-[11px]"
          style={{ left: tip.x + 10, top: tip.y - 30 }}
        >
          {tip.text}
        </div>
      )}
    </div>
  );
}
