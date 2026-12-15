"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useActiveSection, useUI } from "@/components/providers/UIProvider";
import { site } from "@/data/site";
import { usePrefersReducedMotion } from "@/lib/hooks";

/**
 * Floating pill navigation: a rounded bar centered over the page with a solid
 * offset shadow, the active section filled in ink, and round utility buttons.
 */
export function Nav() {
  const { theme, toggleTheme, recruiterMode, setRecruiterMode, goToSection, setPaletteOpen } = useUI();
  const { activeSection, holdSection, spyLock } = useActiveSection();
  const pathname = usePathname();
  const reduced = usePrefersReducedMotion();
  const onHome = pathname === "/";
  const active = pathname === "/resume" ? "resume" : onHome && !recruiterMode ? activeSection : null;
  const isDark = theme === "dark";

  return (
    <header className="print-hidden pointer-events-none sticky top-0 z-40 px-3 pt-4 sm:pt-5">
      <nav aria-label="Primary" className="nav-pill pointer-events-auto mx-auto flex w-fit max-w-full items-center gap-1.5 p-1.5">
        <Link
          href="/"
          className="nav-mark"
          aria-label={`${site.name}, home`}
          onClick={(e) => {
            if (!onHome) return;
            // Already on the home page, where a plain link to "/" does not move: go back
            // to the hero ourselves, leaving the 30-second view if it is showing.
            e.preventDefault();
            spyLock.current = null;
            if (window.location.hash) window.history.pushState(null, "", "/");
            if (recruiterMode) setRecruiterMode(false);
            else window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
          }}
        >
          ME
        </Link>

        <span className="nav-divider hidden md:block" aria-hidden="true" />

        <ul className="hidden items-center md:flex" role="list">
          {site.nav.map((item) => {
            const isActive = active === item.id;
            return (
              <li key={item.id} className="relative">
                {isActive && (
                  <motion.span
                    layoutId="nav-pill"
                    className="nav-active absolute inset-0 rounded-full"
                    transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
                    aria-hidden="true"
                  />
                )}
                <Link
                  href={item.href}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(e) => {
                    if (!item.href.startsWith("/#")) return;
                    if (!onHome) {
                      holdSection(item.id);
                      // Coming from another page: let the link navigate, and make sure the
                      // full site (not the 30-second view) is what it lands on.
                      setRecruiterMode(false);
                      return;
                    }
                    // Already on the home page: scroll ourselves. A plain link does nothing
                    // when its hash is already in the address bar, or while the 30-second
                    // view has the sections unmounted.
                    e.preventDefault();
                    goToSection(item.id);
                    if (window.location.hash !== `#${item.id}`) window.history.pushState(null, "", `#${item.id}`);
                  }}
                  className={`nav-link relative z-10 block rounded-full px-3.5 py-2.5 text-sm lg:px-4 ${isActive ? "is-active" : ""}`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <span className="nav-divider hidden md:block" aria-hidden="true" />

        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="nav-round"
          aria-label="Open command palette"
          title="Command palette (Ctrl or Cmd + K)"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          className="nav-round"
          role="switch"
          aria-checked={isDark}
          aria-label={isDark ? "Switch to Blueprint light theme" : "Switch to Night Ops dark theme"}
          title={isDark ? "Switch to Blueprint" : "Switch to Night Ops"}
        >
          {isDark ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
              <path
                d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            </svg>
          )}
        </button>

        {onHome && (
          <button
            type="button"
            onClick={() => setRecruiterMode(!recruiterMode)}
            aria-pressed={recruiterMode}
            className="nav-cta"
            title="Collapse the site into a recruiter summary"
          >
            {recruiterMode ? "full site" : "30s view"}
          </button>
        )}
      </nav>
    </header>
  );
}
