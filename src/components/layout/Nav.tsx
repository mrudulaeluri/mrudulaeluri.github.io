"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUI } from "@/components/providers/UIProvider";
import { BreakerSwitch } from "./BreakerSwitch";
import { site } from "@/data/site";

const links = [
  { href: "/#lab", label: "Work" },
  { href: "/#experience", label: "Experience" },
  { href: "/#writing", label: "Writing" },
  { href: "/#contact", label: "Contact" },
];

export function Nav() {
  const { recruiterMode, setRecruiterMode, setPaletteOpen } = useUI();
  const pathname = usePathname();
  const onHome = pathname === "/";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-[color-mix(in_oklab,var(--bg)_82%,transparent)] backdrop-blur-md">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6"
      >
        <Link
          href="/"
          className="group flex items-center gap-2.5"
          aria-label={`${site.name}, home`}
        >
          <span className="relative grid h-8 w-8 place-items-center rounded-full border border-line-strong bg-bg-elev font-mono text-[11px] font-medium text-accent">
            ME
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-accent shadow-[var(--glow)]" />
          </span>
          <span className="hidden font-heading text-sm font-medium tracking-tight sm:block">
            {site.name}
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-md px-3 py-2 text-sm text-muted transition-colors hover:bg-surface hover:text-fg"
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {onHome && (
            <button
              type="button"
              onClick={() => setRecruiterMode(!recruiterMode)}
              aria-pressed={recruiterMode}
              className="chip h-10 gap-2 px-3 text-xs"
              title="Collapse the site into a recruiter summary"
            >
              <span
                className={`h-2 w-2 rounded-full transition-colors ${recruiterMode ? "bg-accent" : "bg-muted"}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">30-second view</span>
              <span className="sm:hidden">30s</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="chip h-10 gap-2 px-3 text-xs"
            aria-label="Open command palette"
            title="Command palette (Ctrl or Cmd + K)"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <kbd className="hidden text-[10px] text-muted sm:inline">Ctrl K</kbd>
          </button>
          <BreakerSwitch />
        </div>
      </nav>
    </header>
  );
}
