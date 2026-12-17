"use client";

import { useCallback, useEffect, useMemo, useRef, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import type { SimId } from "@/data/types";
import { projectToneColor, type Tone } from "@/data/lanes";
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
  zoom = 1,
  labelChips = false,
  brightLabels = false,
  interactive = false,
}: {
  id: SimId;
  lane: Tone;
  title: string;
  className?: string;
  /** Draw with this theme's palette whatever the site theme is, for a slot that is always dark. */
  tone?: Theme;
  /** Draws everything this much larger, labels included, for a slot big enough to take it. */
  zoom?: number;
  /** Draws each label as dark text on a white chip, so it reads on the dark panel. */
  labelChips?: boolean;
  /** Draws the grey labels in white. */
  brightLabels?: boolean;
  /** Passes clicks to sims that take them. */
  interactive?: boolean;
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
      w: size.width / zoom,
      h: size.height / zoom,
      pal: palettes[theme],
      chips: labelChips,
      bright: brightLabels,
      lane: projectToneColor(lane, theme),
      mono: `500 11px ${family}`,
      monoSmall: labelChips ? `400 12px ${family}` : `400 10px ${family}`,
    };
  }, [size, theme, lane, zoom, labelChips, brightLabels]);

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
    canvas.getContext("2d")?.setTransform(dpr * zoom, 0, 0, dpr * zoom, 0, 0);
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
  }, [size, env, sim, reduced, render, zoom]);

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

  const clickable = interactive && Boolean(sim.click);
  const point = (e: ReactPointerEvent<HTMLCanvasElement> | ReactMouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    // The page may be scaled with CSS zoom on laptop screens: pointer offsets come in screen
    // pixels, so convert them to the canvas's own CSS pixels first.
    const scale = r.width / (e.currentTarget.offsetWidth || r.width) || 1;
    return [(e.clientX - r.left) / scale / zoom, (e.clientY - r.top) / scale / zoom] as const;
  };
  const onMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const ev = env();
    if (!ev || !sim.hit) return;
    const [x, y] = point(e);
    e.currentTarget.style.cursor = sim.hit(x, y, ev) ? "pointer" : "";
  };
  const onClick = (e: ReactMouseEvent<HTMLCanvasElement>) => {
    const ev = env();
    if (!ev || !sim.click) return;
    const [x, y] = point(e);
    sim.click(x, y, ev);
    if (!animate) render(0);
  };

  return (
    <div ref={wrapRef} className={`relative h-full w-full ${className}`}>
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        role="img"
        aria-label={title}
        onPointerMove={clickable ? onMove : undefined}
        onClick={clickable ? onClick : undefined}
      />
    </div>
  );
}
