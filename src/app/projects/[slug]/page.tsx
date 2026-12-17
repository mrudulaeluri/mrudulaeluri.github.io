import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, ViewTransition } from "react";
import { notFound } from "next/navigation";
import { laneById, type Tone } from "@/data/lanes";
import { site } from "@/data/site";
import { featuredProjects, getProject, hasCodeLinks, isFlagship, stripBold, visibleProjects } from "@/lib/projects";
import { Bullet } from "@/components/ui/Badges";
import { ArchitectureDiagram } from "@/components/case-study/ArchitectureDiagram";
import { CursorField, CursorText } from "@/components/hero/CursorText";
import { CaseSection } from "@/components/case-study/CaseSection";
import { Arrow, LanePills } from "@/components/case-study/LaneRows";
import { HandDiagram } from "@/components/case-study/HandDiagram";
import { handDiagrams } from "@/components/case-study/diagrams";
import { ProjectNav } from "@/components/case-study/ProjectNav";
import { StackCard } from "@/components/case-study/StackCard";
import { IconSprite } from "@/components/ui/IconSprite";
import { SimCanvas } from "@/components/sims/SimCanvas";
import { simTitles } from "@/components/sims/registry";

export const dynamicParams = false;

export function generateStaticParams() {
  return visibleProjects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  const description = stripBold(p.asides?.architecture ?? p.bullets[0]);
  return {
    title: p.name,
    description,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: {
      type: "article",
      url: `${site.url}/projects/${p.slug}`,
      title: `${p.name}: ${p.hook}`,
      description,
    },
    twitter: { card: "summary_large_image", title: p.name, description },
  };
}

/** Text still to be written: empty, "coming soon", or a bracketed note like "[LLM provider]". */
function missing(text?: string): boolean {
  return !text || /coming soon/i.test(text) || /^\[.*\]$/.test(text.trim());
}

/** Where a piece of the write-up will go, so every project page has the same structure. */
function Placeholder({ children, className = "" }: { children: string; className?: string }) {
  return <p className={`cs-ph ${className}`}>{children}</p>;
}

function BackPill() {
  return (
    <Link href="/#projects" className="cs-back">
      <span className="cs-circle">
        <Arrow left />
      </span>
      Back to projects
    </Link>
  );
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const primary = p.flagshipOf ?? p.lanes[0];
  // The first of the top projects keeps the color its card has there.
  const tone: Tone = featuredProjects()[0]?.slug === p.slug ? "cyan" : primary;
  const hasDiagram = p.architecture.nodes.length > 0;
  const hand = handDiagrams[p.slug];
  const bullets = p.bullets.filter((b) => !missing(b));
  const results = p.results ?? bullets;
  const challengeAside = p.asides?.challenge ?? (missing(p.bullets[1]) ? undefined : p.bullets[1]);
  const architectureIntro = p.paper ? p.asides?.architecture : (p.asides?.architecture ?? (missing(p.bullets[0]) ? undefined : p.bullets[0]));
  // A paper reads as a question, a taxonomy, arguments and conclusions.
  const titles = p.paper
    ? { challenge: "The question", architecture: "Taxonomy", decisions: "Key arguments", results: "What it concludes" }
    : { challenge: "The challenge", architecture: "Architecture", decisions: "Key decisions", results: "Results" };
  const links = hasCodeLinks(p);
  const flagships = p.lanes.filter((l) => isFlagship(p, l));
  // "SeatSafe: Fault-Tolerant ..." reads as a subtitle once the name is the heading.
  const subtitle = p.title.startsWith(`${p.name}: `) ? p.title.slice(p.name.length + 2) : p.title;
  const [firstWord, ...restWords] = subtitle.split(" ");
  const at = p.highlight ? subtitle.indexOf(p.highlight) : -1;
  const [before, mark, after] =
    at >= 0
      ? [subtitle.slice(0, at), p.highlight!, subtitle.slice(at + p.highlight!.length)]
      : ["", firstWord, ` ${restWords.join(" ")}`];
  const metrics = p.metrics.slice(0, 8);

  return (
    <article className="cs" data-lane={tone}>
      <IconSprite />
      <BackPill />

      <div className="cs-top">
      <header className="cs-head">
        <div className="cs-meta">
          <LanePills lanes={p.lanes} />
        </div>
        <div className="cs-namerow">
          <ViewTransition name={`project-${p.slug}`}>
            <h1 className="cs-name">{p.name}</h1>
          </ViewTransition>
          {links && (
            <ul className="cs-namelinks">
              {p.links!.map((l) => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="cs-linkpill">
                    {l.label}
                    <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
                    </svg>
                    <span className="sr-only"> (opens in new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="cs-title">
          {before}
          <span>{mark}</span>
          {after}
        </p>
        <CursorField as="div">
          <CursorText as="p" text={p.hook} radius={0} autoplay boxOnly className="cs-hook" />
        </CursorField>
        {p.answer ? <p className="cs-answer">{p.answer}</p> : <Placeholder className="cs-ph-answer">The answer to the question, in one line.</Placeholder>}
        {p.role ? <p className="cs-role">{p.role}</p> : <Placeholder className="cs-ph-role">Team and role: who it was built with and what I owned.</Placeholder>}
      </header>

      <dl className="cs-strip">
        {metrics.length > 0
          ? metrics.map((m) => (
              <div key={m.label}>
                <dt>{m.value}</dt>
                <dd>{m.label}</dd>
              </div>
            ))
          : [1, 2, 3, 4].map((i) => (
              <div key={i} className="is-ph">
                <dt>—</dt>
                <dd>Result coming soon</dd>
              </div>
            ))}
      </dl>
      </div>

      {p.sim && (
        <div className="cs-simrow">
          <div className="cs-sim" data-sim={p.sim}>
            <div className="cs-sim-canvas">
              <Suspense>
                <SimCanvas id={p.sim} lane={tone} title={simTitles[p.sim]} tone="dark" zoom={1.4} labelChips interactive />
              </Suspense>
            </div>
            <p className="cs-sim-note">{simTitles[p.sim].replace(/^Simulation: (.)/, (_, c: string) => c.toUpperCase())}</p>
          </div>
        </div>
      )}

      <div className="cs-cols">
          <div className="cs-main">
            <CaseSection title={titles.challenge} marker>
              {missing(p.challenge) ? (
                <Placeholder>What made this hard, in two or three sentences.</Placeholder>
              ) : (
                p.challenge.split("\n\n").map((para) => (
                  <p key={para} className="cs-challenge">
                    {para}
                  </p>
                ))
              )}
              {challengeAside ? (
                <p className="cs-answer cs-challenge-aside">
                  <Bullet text={challengeAside} />
                </p>
              ) : (
                <Placeholder className="cs-ph-answer">How the hard part was solved, in one line.</Placeholder>
              )}
            </CaseSection>

            <CaseSection title={titles.architecture} marker>
              {architectureIntro ? (
                <p className="cs-challenge">
                  <Bullet text={architectureIntro} />
                </p>
              ) : (
                !p.paper && <Placeholder>What was built and at what scale, in one sentence.</Placeholder>
              )}
              {!hasDiagram && <div className="cs-ph cs-ph-diagram">Architecture diagram coming soon.</div>}
              {hasDiagram && (
              <div className={hand ? "cs-diagram is-own" : "cs-diagram"}>
                <Suspense>
                  {hand ? (
                    <HandDiagram spec={hand} arch={p.architecture} lane={tone} />
                  ) : (
                    <ArchitectureDiagram arch={p.architecture} lane={tone} />
                  )}
                </Suspense>
              </div>
              )}
              {/* On a phone the diagram becomes a list, top to bottom, with each reason written out. */}
              {hasDiagram && !hand && (
              <ol className="cs-nodelist">
                {p.architecture.nodes.map((n) => (
                  <li key={n.id}>
                    <b>{n.label}</b>
                    <span>{n.why}</span>
                  </li>
                ))}
              </ol>
              )}
              {p.architecturePoints && p.architecturePoints.length > 0 && (
                <ul className="cs-challenge mt-4 space-y-2">
                  {p.architecturePoints.map((t) => (
                    <li key={t} className="flex gap-2.5">
                      <span className="shrink-0 font-bold" style={{ color: "var(--lane)" }} aria-hidden="true">
                        →
                      </span>
                      <span>
                        <Bullet text={t} />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CaseSection>

            <CaseSection title={titles.decisions} marker>
              <ul className="cs-decisions">
                {p.decisions.length === 0 && (
                  <>
                    <li className="cs-card cs-decision is-tradeoff">
                      <p className="cs-tag">the tradeoff</p>
                      <h3>Coming soon</h3>
                      <p>The main tradeoff: what was given up, and what for.</p>
                    </li>
                    <li className="cs-card cs-decision is-ph">
                      <h3>Coming soon</h3>
                      <p>A design choice and the reason for it.</p>
                    </li>
                  </>
                )}
                {p.decisions.map((d) => (
                  <li key={d.title} className={`cs-card cs-lift cs-decision ${d.tradeoff ? "is-tradeoff" : ""}`}>
                    {d.tradeoff && <p className="cs-tag">{d.tag ?? "the tradeoff"}</p>}
                    <h3>{d.title}</h3>
                    <p>{d.detail}</p>
                  </li>
                ))}
              </ul>
            </CaseSection>

            <CaseSection title={titles.results} marker>
              {results.length > 0 ? (
                <ul className="cs-results">
                  {results.map((b) => (
                    <li key={b}>
                      <Bullet text={b} />
                    </li>
                  ))}
                </ul>
              ) : (
                <Placeholder>What it achieved and how that was measured.</Placeholder>
              )}
            </CaseSection>

            {!p.paper && (
              <CaseSection title={p.bugsTitle ?? "Bugs our testing caught"} marker>
                <ul className="cs-decisions cs-bugs">
                  {p.bugs && p.bugs.length > 0 ? (
                    p.bugs.map((b) => (
                      <li key={b.title} className="cs-card cs-decision">
                        <h3>{b.title}</h3>
                        <p>{b.detail}</p>
                      </li>
                    ))
                  ) : (
                    <li className="cs-card cs-decision is-ph">
                      <h3>Coming soon</h3>
                      <p>A bug that testing caught, what caused it, and how it was fixed.</p>
                    </li>
                  )}
                </ul>
              </CaseSection>
            )}
          </div>

          <aside className="cs-aside">
            <StackCard p={p} />
          </aside>
        </div>

      <ProjectNav p={p} tone={tone === primary ? undefined : tone} />
      <div className="cs-foot">
        <BackPill />
      </div>
    </article>
  );
}
