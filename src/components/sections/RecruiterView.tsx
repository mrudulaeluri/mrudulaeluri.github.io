"use client";

import Link from "next/link";
import { site } from "@/data/site";
import { skillGroups } from "@/data/skills";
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
      <div className="mt-4 flex items-center gap-4">
        <img src={site.photo.src} srcSet={site.photo.srcSet} alt={site.photo.alt} width={72} height={72} className="h-18 w-18 rounded-full border-2 border-accent bg-bg-elev object-cover" />
        <div>
          <h1 className="display text-3xl sm:text-4xl">{site.name}</h1>
          <p className="mt-1 font-heading text-lg font-semibold text-fg">{site.positioning}</p>
        </div>
      </div>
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
            <li key={p.slug} className="card p-4" data-lane={p.lanes[0]}>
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

      <h2 className="section-label mt-10 mb-3">skills</h2>
      <dl className="grid gap-2 sm:grid-cols-2">
        {skillGroups.map((g) => (
          <div key={g.id} className="flex gap-2 text-sm" data-lane={g.lane ?? "accent"}>
            <dt className="shrink-0 font-mono text-xs" style={{ color: "var(--lane)" }}>
              {g.title}
            </dt>
            <dd className="text-muted">{g.skills.slice(0, 6).map((s) => s.name).join(", ")}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 font-mono text-xs text-muted">
        <button type="button" className="link" onClick={() => setRecruiterMode(false)}>
          Full skills section
        </button>{" "}
        · <Link href="/resume" className="link">Resume page</Link>
      </p>

      <h2 className="section-label mt-10 mb-3">contact</h2>
      <div className="flex flex-wrap gap-2.5">
        <CopyEmailButton />
        <a href={`mailto:${site.email}`} className="btn">
          {site.email}
        </a>
        <Link href="/resume" className="btn">
          Resume
        </Link>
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
