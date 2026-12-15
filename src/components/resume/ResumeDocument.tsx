import type { ReactNode } from "react";
import Link from "next/link";
import { resume } from "@/data/resume";
import { site } from "@/data/site";
import { PrintButton } from "./PrintButton";

function Entry({
  title,
  org,
  location,
  dates,
  bullets,
  stack,
  href,
}: {
  title: string;
  org?: string;
  location?: string;
  dates: string;
  bullets: string[];
  stack?: string;
  href?: string;
}) {
  return (
    <div className="card card-static p-4 sm:p-5 print:p-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
        <h3 className="text-base font-bold">
          {href ? (
            <Link href={href} className="link link-quiet">
              {title}
            </Link>
          ) : (
            title
          )}
          {org && <span className="font-normal text-muted"> | {org}</span>}
          {location && <span className="font-normal text-muted"> | {location}</span>}
        </h3>
        <span className="font-mono text-xs text-muted">{dates}</span>
      </div>
      {stack && <p className="mt-0.5 text-xs italic text-muted">{stack}</p>}
      <ul className="mt-2 space-y-1 text-sm leading-relaxed text-muted print:space-y-0.5">
        {bullets.map((b) => (
          <li key={b} className="flex gap-2">
            <span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-fg" aria-hidden="true" />
            <span>{b}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return <h2 className="mt-8 mb-3 border-b border-line pb-1 font-heading text-sm font-bold uppercase tracking-[0.12em] text-fg print:mt-3">{children}</h2>;
}

/**
 * The resume as a page: the HTML version of the PDF. Used by /resume and by the
 * 30-second view on the home page, so the two can never drift apart.
 */
export function ResumeDocument({ label = "resume · HTML version of the PDF", children }: { label?: string; children?: ReactNode }) {
  const c = resume.contact;
  return (
    <article className="resume-page mx-auto max-w-4xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
      <div className="print-hidden mb-8 flex flex-wrap items-center justify-between gap-3">
        <p className="section-label">{label}</p>
        <div className="flex gap-2">
          <PrintButton />
          <a href={site.resume} download="Mrudula-Eluri-Resume.pdf" className="btn btn-primary">
            Download PDF
          </a>
        </div>
      </div>

      <header className="text-center">
        <h1 className="display text-4xl sm:text-5xl">{resume.name}</h1>
        <p className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
          <span>{c.phone}</span>
          <span aria-hidden="true">|</span>
          <a href={`mailto:${c.email}`} className="link">
            {c.email}
          </a>
          <span aria-hidden="true">|</span>
          <a href={c.linkedin} className="link" target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <span aria-hidden="true">|</span>
          <a href={c.github} className="link" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <span aria-hidden="true">|</span>
          <span>{c.location}</span>
        </p>
      </header>

      <Heading>Education</Heading>
      <div className="space-y-2">
        {resume.education.map((e) => (
          <div key={e.degree} className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
            <p>
              <span className="font-semibold">{e.school}</span> | {e.degree} | {e.location} | GPA: {e.gpa}
            </p>
            <span className="font-mono text-xs text-muted">{e.dates}</span>
          </div>
        ))}
        <p className="text-sm italic text-muted">Relevant Coursework: {resume.coursework}</p>
      </div>

      <Heading>Professional Experience</Heading>
      <div className="space-y-3">
        {resume.experience.map((x) => (
          <Entry key={x.title + x.org} title={x.title} org={x.org} location={x.location} dates={x.dates} bullets={x.bullets} />
        ))}
      </div>

      <Heading>Projects</Heading>
      <div className="space-y-3">
        {resume.projects.map((x) => (
          <Entry key={x.title} title={x.title} dates={x.dates} bullets={x.bullets} stack={x.stack} href={"slug" in x && x.slug ? `/projects/${x.slug}` : undefined} />
        ))}
      </div>

      <Heading>Technical Skills</Heading>
      <dl className="space-y-1 text-sm">
        {resume.skills.map((s) => (
          <div key={s.label} className="flex flex-wrap gap-x-2">
            <dt className="font-semibold">{s.label}:</dt>
            <dd className="text-muted">{s.items}</dd>
          </div>
        ))}
      </dl>

      <Heading>Leadership and Awards</Heading>
      <div className="space-y-3">
        {resume.leadership.map((x) => (
          <Entry key={x.title} title={x.title} org={x.org} location={x.location} dates={x.dates} bullets={x.bullets} />
        ))}
      </div>
      {children}
    </article>
  );
}
