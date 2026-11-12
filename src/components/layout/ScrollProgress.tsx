"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useUI } from "@/components/providers/UIProvider";
import { sectionById } from "@/data/sections";

/**
 * A thin progress bar at the very top, colored by the section in view.
 * Also owns the scrollspy observer so the nav and the bar agree.
 */
export function ScrollProgress() {
  const { activeSection, setActiveSection, recruiterMode } = useUI();
  const barRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]);

  // Scrollspy: the section whose top band crosses the upper-middle of the viewport wins.
  useEffect(() => {
    if (pathname !== "/" || recruiterMode) {
      setActiveSection(null);
      return;
    }
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-section]"));
    if (els.length === 0) return;
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = e.target.getAttribute("data-section")!;
          if (e.isIntersecting) visible.set(id, e.boundingClientRect.top);
          else visible.delete(id);
        }
        if (visible.size === 0) {
          // Above the first section (back in the hero), nothing is active. In a gap between
          // two sections, keep the last one lit.
          if (els[0].getBoundingClientRect().top > window.innerHeight * 0.35) setActiveSection(null);
          return;
        }
        // Prefer the section closest to the top of the viewport band.
        const [best] = [...visible.entries()].sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]));
        setActiveSection(best[0]);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.1, 0.5, 1] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname, recruiterMode, setActiveSection]);

  const lane = activeSection ? sectionById[activeSection]?.lane : undefined;

  return (
    <div
      aria-hidden="true"
      className="print-hidden pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]"
      data-lane={lane ?? "accent"}
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left"
        style={{
          transform: "scaleX(0)",
          background: "var(--lane)",
          boxShadow: "0 0 10px color-mix(in oklab, var(--lane) 60%, transparent)",
          transition: "background-color 300ms var(--ease-out-quart)",
        }}
      />
    </div>
  );
}
