"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useActiveSection, useUI } from "@/components/providers/UIProvider";
import { sectionById } from "@/data/sections";

/**
 * A thin progress bar at the very top, colored by the section in view.
 * Also owns the scrollspy observer so the nav and the bar agree.
 */
export function ScrollProgress() {
  const { recruiterMode } = useUI();
  const { activeSection, setActiveSection, spyLock } = useActiveSection();
  const barRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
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

  // Scrollspy: the active section is the last one whose top has passed a line 40% down the
  // viewport. Read on scroll rather than from an IntersectionObserver, so a short section
  // (or one that mounts late) is never skipped. At the very bottom the last section wins.
  useEffect(() => {
    if (pathname !== "/" || recruiterMode) {
      setActiveSection(null);
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const els = document.querySelectorAll<HTMLElement>("[data-section]");
      if (els.length === 0) return;
      const line = window.innerHeight * 0.4;
      let current: string | null = null;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= line) current = el.getAttribute("data-section");
      }
      const doc = document.documentElement;
      if (current && window.scrollY + window.innerHeight >= doc.scrollHeight - 2) {
        current = els[els.length - 1].getAttribute("data-section");
      }
      // A clicked link holds its section active until the scroll arrives there (or times out),
      // so the highlight does not run through every section in between.
      const lock = spyLock.current;
      if (lock) {
        if (current !== lock.id && performance.now() < lock.until) return;
        spyLock.current = null;
      }
      setActiveSection(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    // The moment the visitor scrolls by hand, the hold is off and the spy follows them.
    const release = () => {
      spyLock.current = null;
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchmove", release, { passive: true });
    window.addEventListener("keydown", release);
    // Sections hydrate in slices, so look again once the rest of the page has settled.
    const late = window.setTimeout(update, 600);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchmove", release);
      window.removeEventListener("keydown", release);
      window.clearTimeout(late);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname, recruiterMode, setActiveSection, spyLock]);

  const lane = activeSection ? sectionById[activeSection]?.lane : undefined;

  // The bar takes the color of the rule under the section's title. In Experience, Skills
  // and Projects that rule follows the open folder, group or lane, so the bar is re-read
  // whenever a lane marker inside the section changes, and when the theme flips.
  useEffect(() => {
    const wrap = wrapRef.current;
    const section = activeSection ? document.getElementById(activeSection) : null;
    if (!wrap) return;
    if (!section) {
      wrap.style.removeProperty("--lane");
      return;
    }
    const read = () => {
      const header = section.querySelector(":scope > div > header");
      const color = header ? getComputedStyle(header).getPropertyValue("--lane").trim() : "";
      if (color) wrap.style.setProperty("--lane", color);
      else wrap.style.removeProperty("--lane");
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(section, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-lane"] });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, [activeSection, pathname, recruiterMode]);

  return (
    <div
      ref={wrapRef}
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
