import type { ReactNode } from "react";
import Link from "next/link";
import { resume } from "@/data/resume";
import { site } from "@/data/site";
import { Bullet } from "@/components/ui/Badges";
import { PrintButton } from "./PrintButton";

/** A web address as it should read on paper: no scheme, no www, no trailing slash. */
const shortUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

const Sep = () => (
  <span className="rs-sep" aria-hidden="true">
    |
  </span>
);

function Row({
  title,
  parts = [],
  location,
  dates,
  href,
  github,
}: {
  title: string;
  parts?: string[];
  location?: string;
  dates?: string;
  href?: string;
  github?: string;
}) {
  return (
    <div className="rs-row">
      <h3>
        {href ? (
          <Link href={href} className="rs-title-link">
            {title}
          </Link>
        ) : (
          <b>{title}</b>
        )}
        {parts.map((part) => (
          <span key={part}>
            <Sep />
            {part}
          </span>
        ))}
        {location && (
          <span>
            <Sep />
            <span className="rs-muted">{location}</span>
          </span>
        )}
      </h3>
      {dates && <span className="rs-date">{dates}</span>}
      {github && (
        <a href={github} target="_blank" rel="noreferrer" className="rs-repo">
          GitHub
        </a>
      )}
    </div>
  );
}

function Entry({
  bullets,
  stack,
  ...row
}: {
  title: string;
  parts?: string[];
  location?: string;
  dates?: string;
  href?: string;
  github?: string;
  bullets: string[];
  stack?: string;
}) {
  return (
    <div className="rs-entry">
      <Row {...row} />
      {stack && <p className="rs-stack">{stack}</p>}
      <ul className="rs-bullets">
        {bullets.map((b) => (
          <li key={b}>
            <Bullet text={b} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rs-block">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

/**
 * The resume as a page: the HTML version of the PDF. Used by /resume and by the
 * 30-second view on the home page, so the two can never drift apart. It is one plain
 * sheet with no motion, and it prints to a single US Letter page.
 */
export function ResumeDocument({ label = "resume · HTML version of the PDF", children }: { label?: string; children?: ReactNode }) {
  const c = resume.contact;
  return (
    <article className="rs">
      <div className="rs-bar print-hidden">
        <p>{label}</p>
        <div>
          <PrintButton />
          <a href={site.resume} download={site.resumeFile} className="rs-btn rs-btn-primary">
            Download PDF
          </a>
        </div>
      </div>

      <div className="rs-sheet">
        <header className="rs-head">
          <h1>{resume.name}</h1>
          <p className="rs-contact">
            <span>{c.phone}</span>
            <Sep />
            <a href={`mailto:${c.email}`}>{c.email}</a>
            <Sep />
            <a href={c.linkedin} target="_blank" rel="noreferrer" data-print={shortUrl(c.linkedin)}>
              LinkedIn
            </a>
            <Sep />
            <a href={c.github} target="_blank" rel="noreferrer" data-print={shortUrl(c.github)}>
              GitHub
            </a>
            <Sep />
            <a href={c.portfolio} target="_blank" rel="noreferrer" data-print={shortUrl(c.portfolio)}>
              Portfolio
            </a>
            <Sep />
            <span>{c.location}</span>
          </p>
          <p className="rs-tagline">{site.positioning}</p>
        </header>

        <Block title="Education">
          {resume.education.map((e) => (
            <Row key={e.degree} title={e.school} parts={[e.degree]} location={`${e.location} | GPA ${e.gpa}`} dates={e.dates} />
          ))}
          <p className="rs-line">
            <b>Relevant Coursework:</b> {resume.coursework}
          </p>
        </Block>

        <Block title="Professional Experience">
          {resume.experience.map((x) => (
            <Entry key={x.title + x.org} title={x.title} parts={[x.org]} location={x.location} dates={x.dates} bullets={x.bullets} />
          ))}
        </Block>

        <Block title="Projects">
          {resume.projects.map((x) => (
            <Entry
              key={x.title}
              title={x.title}
              github={"github" in x ? x.github : undefined}
              bullets={x.bullets}
              stack={x.stack}
              href={"slug" in x && x.slug ? `/projects/${x.slug}` : undefined}
            />
          ))}
        </Block>

        <Block title="Technical Skills">
          {resume.skills.map((s) => (
            <p key={s.label} className="rs-line">
              <b>{s.label}:</b> {s.items}
            </p>
          ))}
        </Block>

        <Block title="Leadership and Awards">
          {resume.leadership.map((x) => (
            <Entry key={x.title} title={x.title} parts={[x.org]} location={x.location} dates={x.dates} bullets={x.bullets} />
          ))}
        </Block>
      </div>
      {children}
    </article>
  );
}
