"use client";

import Link from "next/link";
import { site } from "@/data/site";
import { getProject } from "@/lib/projects";
import { LaneDots, StatusBadge } from "@/components/ui/Badges";
import { CopyEmailButton } from "./Contact";
import { useUI } from "@/components/providers/UIProvider";

/** The 30-second view: one screen a recruiter can read without scrolling much. */
export function RecruiterView() {
  const { setRecruiterMode } = useUI();
  const top = site.recruiterTopProjects.map(getProject).filter(Boolean);
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16" aria-label="30-second summary">
      <p className="section-label">30-second view</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{site.name}</h1>
      <p className="mt-2 font-heading text-xl text-fg">{site.positioning}</p>
      <p className="mt-3 max-w-2xl text-muted">{site.subtitle}</p>

      <ul className="mt-6 flex flex-wrap gap-2 font-mono text-xs">
        {site.signals.map((s) => (
          <li key={s.label} className="chip">
            <span className="text-fg">{s.value}</span>
            <span className="text-muted">{s.label}</span>
          </li>
        ))}
      </ul>

      <h2 className="section-label mt-10 mb-3">top 3 projects</h2>
      <ol className="grid gap-3">
        {top.map((p) =>
          p ? (
            <li key={p.slug} className="card p-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <LaneDots lanes={p.lanes} />
                <StatusBadge status={p.status} />
                <span className="font-mono text-xs text-muted">{p.year}</span>
              </div>
              <h3 className="mt-2 text-lg font-semibold">
                <Link href={`/projects/${p.slug}`} className="hover:text-accent">
                  {p.name}
                </Link>
              </h3>
              <p className="mt-1 text-sm text-muted">{p.hook}</p>
              <p className="mt-2 text-sm leading-relaxed">{p.bullets[0].replace(/\*\*/g, "")}</p>
            </li>
          ) : null,
        )}
      </ol>

      <h2 className="section-label mt-10 mb-3">stack</h2>
      <ul className="flex flex-wrap gap-1.5">
        {site.recruiterStack.map((s) => (
          <li key={s} className="rounded-md border border-line bg-surface px-2 py-1 font-mono text-xs">
            {s}
          </li>
        ))}
      </ul>

      <h2 className="section-label mt-10 mb-3">contact</h2>
      <div className="flex flex-wrap gap-2.5">
        <CopyEmailButton />
        <a href={`mailto:${site.email}`} className="btn">
          {site.email}
        </a>
        <a href={site.resume} className="btn" target="_blank" rel="noreferrer">
          Resume
        </a>
        <a href={site.linkedin} className="btn" target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        <a href={site.github} className="btn" target="_blank" rel="noreferrer">
          GitHub
        </a>
      </div>

      <button type="button" className="chip mt-10" onClick={() => setRecruiterMode(false)}>
        back to the full site
      </button>
    </section>
  );
}
