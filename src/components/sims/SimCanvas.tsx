"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import type { SimId } from "@/data/types";
import { laneById, type LaneId } from "@/data/lanes";
import { useUI } from "@/components/providers/UIProvider";
import { useInView, usePageVisible, usePrefersReducedMotion, useSize } from "@/lib/hooks";
import { palettes, type Theme } from "@/lib/theme";
import { sims } from "./registry";
import type { SimEnv } from "./types";

/**
 * Runs a flagship mini-simulation. The loop only runs while the canvas is on
 * screen and the tab is visible. With reduced motion it renders one static
 * frame from a few simulated seconds.
 */
export function SimCanvas({
  id,
  lane,
  title,
  className = "",
  tone,
}: {
  id: SimId;
  lane: LaneId;
  title: string;
  className?: string;
  /** Draw with this theme's palette whatever the site theme is, for a slot that is always dark. */
  tone?: Theme;
}) {
  const ui = useUI();
  const theme = tone ?? ui.theme;
  const reduced = usePrefersReducedMotion();
  const pageVisible = usePageVisible();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useSize(wrapRef);
  const inView = useInView(wrapRef, { threshold: 0.2 });
  const sim = useMemo(() => sims[id](), [id]);
  const initialised = useRef(false);
  const lastRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const animate = !reduced && inView && pageVisible;

  const env = useCallback((): SimEnv | null => {
    const canvas = canvasRef.current;
    if (!canvas || size.width === 0) return null;
    const family = getComputedStyle(canvas).getPropertyValue("--font-mono") || "monospace";
    return {
      w: size.width,
      h: size.height,
      pal: palettes[theme],
      lane: theme === "dark" ? laneById[lane].dark : laneById[lane].light,
      mono: `500 11px ${family}`,
      monoSmall: `400 10px ${family}`,
    };
  }, [size, theme, lane]);

  const render = useCallback(
    (dt: number) => {
      const canvas = canvasRef.current;
      const e = env();
      if (!canvas || !e) return;
      const c = canvas.getContext("2d");
      if (!c) return;
      if (!initialised.current) {
        sim.reset(e);
        initialised.current = true;
      }
      if (dt > 0) sim.step(dt, e);
      c.clearRect(0, 0, e.w, e.h);
      sim.draw(c, e);
    },
    [env, sim],
  );

  // Backing store and static frame.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size.width === 0) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(size.width * dpr);
    canvas.height = Math.round(size.height * dpr);
    canvas.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
    const e = env();
    if (e) {
      sim.reset(e);
      initialised.current = true;
      if (reduced) {
        // Advance a few seconds so the still frame shows something happening.
        for (let i = 0; i < 180; i++) sim.step(1 / 30, e);
      }
    }
    render(0);
  }, [size, env, sim, reduced, render]);

  useEffect(() => {
    if (!animate) return;
    lastRef.current = performance.now();
    // Capped near 30fps: these are small illustrations, and shorter, rarer frames
    // keep the main thread free on slow devices.
    const loop = (now: number) => {
      rafRef.current = requestAnimationFrame(loop);
      const elapsed = now - lastRef.current;
      if (elapsed < 30) return;
      const dt = Math.min(0.05, elapsed / 1000);
      lastRef.current = now;
      render(dt);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [animate, render]);

  return (
    <div ref={wrapRef} className={`relative h-full w-full ${className}`}>
      <canvas ref={canvasRef} className="block h-full w-full" role="img" aria-label={title} />
    </div>
  );
}
