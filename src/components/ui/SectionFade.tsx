"use client";

import { useEffect } from "react";

/** Where on the screen "the section being read" is judged, as a share of the window height.
    The same line the nav highlight uses, so the two always agree. */
const FOCUS_LINE = 0.4;
/** How far a boundary travels across the focus line while focus passes from one section to
    the next, as a share of the window height. */
const HANDOFF = 0.36;
/** How washed-out a section that is not in focus gets at most. */
const MAX_WASH = 0.48;
/** Share of the window height, at either end of the page, over which whatever cannot reach
    the focus line is brought into focus anyway. */
const END_ZONE = 0.35;

const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = (t: number) => Math.min(1, Math.max(0, t));

/**
 * Keeps one section in focus at a time. Every section (and the hero) carries a wash of its
 * own background color (.section-leave in globals.css). The section lying across the focus
 * line has no wash; the one being left above and the one coming up below are washed a
 * little, so they recede. As a boundary crosses the focus line, the wash passes from one
 * section to the other in step with the scroll: both sit halfway when the boundary is on
 * the line.
 *
 * On a tall window the page runs out before the last sections can reach the line. So over
 * the final stretch of the page, every section that ends up fully on screen comes into
 * focus, and nothing is left faded that the visitor has no way to scroll to. The hero gets
 * the same treatment at the very top.
 *
 * Opacity only, driven by the scroll position with no timers. Renders nothing itself.
 */
export function SectionFade() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const shown = new Set<HTMLElement>();
    let raf = 0;

    const paint = () => {
      raf = 0;
      const vh = window.innerHeight;
      const line = vh * FOCUS_LINE;
      const left = Math.max(0, document.documentElement.scrollHeight - vh - window.scrollY);
      const start = ease(clamp(1 - window.scrollY / (vh * END_ZONE)));
      const end = ease(clamp(1 - left / (vh * END_ZONE)));
      const washes = document.querySelectorAll<HTMLElement>(".section-leave > div");

      washes.forEach((wash, i) => {
        const host = wash.parentElement?.parentElement;
        if (!host) return;
        const box = host.getBoundingClientRect();
        let strength = 0;
        if (!reduce.matches && box.bottom > 0 && box.top < vh) {
          // How deep the focus line sits inside this section; negative when it is outside.
          const depth = Math.min(line - box.top, box.bottom - line);
          const span = Math.min(vh * HANDOFF, box.height * 0.9);
          let focus = ease(clamp(0.5 + depth / span));
          if (i === 0) focus = Math.max(focus, start);
          // box.top - left is where this section's top rests once the page is fully scrolled.
          if (box.top - left >= 0) focus = Math.max(focus, end);
          strength = (1 - focus) * MAX_WASH;
        }
        if (strength > 0.004) {
          wash.style.opacity = strength.toFixed(3);
          wash.style.visibility = "visible";
          shown.add(wash);
        } else if (shown.has(wash)) {
          wash.style.opacity = "0";
          wash.style.visibility = "hidden";
          shown.delete(wash);
        }
      });
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    reduce.addEventListener("change", onScroll);
    // Sections change height as their content loads or is filtered.
    const sizes = new ResizeObserver(onScroll);
    sizes.observe(document.body);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      reduce.removeEventListener("change", onScroll);
      sizes.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
