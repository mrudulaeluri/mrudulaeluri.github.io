import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import { laneById } from "@/data/lanes";
import { site } from "@/data/site";
import { getProject, hasCodeLinks, stripBold, visibleProjects } from "@/lib/projects";
import { Bullet, LaneChip, StatusBadge } from "@/components/ui/Badges";
import { ArchitectureDiagram } from "@/components/case-study/ArchitectureDiagram";
import { ProjectNav } from "@/components/case-study/ProjectNav";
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
  const description = stripBold(p.bullets[0]);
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

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const primary = p.flagshipOf ?? p.lanes[0];
  const inProgress = p.status === "in-progress";

  return (
    <article className="mx-auto max-w-5xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12" data-lane={primary}>
      <Link href="/#lab" className="font-mono text-xs text-muted hover:text-fg">
        {"<-"} back to the project lab
      </Link>

      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-2">
          {p.lanes.map((l) => (
            <LaneChip key={l} lane={l} small />
          ))}
          <StatusBadge status={p.status} />
          <span className="font-mono text-xs text-muted">{p.period ?? p.year}</span>
          {p.flagshipOf && <span className="font-mono text-xs text-muted">flagship · {laneById[p.flagshipOf].short}</span>}
        </div>
        <p className="mt-5 font-mono text-sm text-muted">{p.title}</p>
        <ViewTransition name={`project-${p.slug}`}>
          <h1 className="mt-2 max-w-3xl text-3xl font-bold leading-tight sm:text-4xl lg:text-[2.75rem]">{p.hook}</h1>
        </ViewTransition>
        {inProgress && (
          <p className="mt-4 max-w-2xl rounded-lg border border-dashed border-line px-4 py-2.5 text-sm text-muted">
            This project is in progress. The design below is how it works and the numbers are what it is built to hit.
          </p>
        )}
      </header>

      {p.sim && (
        <div className="card mt-8 h-56 overflow-hidden sm:h-64">
          <SimCanvas id={p.sim} lane={primary} title={simTitles[p.sim]} />
        </div>
      )}

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_260px]">
        <div className="min-w-0 space-y-14">
          <section aria-labelledby="challenge">
            <p className="section-label">01</p>
            <h2 id="challenge" className="mt-1 text-2xl font-bold">
              Challenge
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed">{p.challenge}</p>
            <p className="mt-4 max-w-2xl border-l-2 pl-4 text-base leading-relaxed text-muted" style={{ borderColor: "var(--lane)" }}>
              <Bullet text={p.bullets[1]} />
            </p>
          </section>

          <section aria-labelledby="architecture">
            <p className="section-label">02</p>
            <h2 id="architecture" className="mt-1 text-2xl font-bold">
              Architecture
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
              <Bullet text={p.bullets[0]} />
            </p>
            <div className="mt-6">
              <ArchitectureDiagram arch={p.architecture} lane={primary} />
            </div>
          </section>

          <section aria-labelledby="decisions">
            <p className="section-label">03</p>
            <h2 id="decisions" className="mt-1 text-2xl font-bold">
              Key decisions
            </h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {p.decisions.map((d) => (
                <li key={d.title} className={`card p-4 ${d.tradeoff ? "sm:col-span-2" : ""}`}>
                  {d.tradeoff && <p className="section-label mb-1" style={{ color: "var(--lane)" }}>tradeoff</p>}
                  <h3 className="font-heading text-base font-semibold">{d.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{d.detail}</p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="results">
            <p className="section-label">04</p>
            <h2 id="results" className="mt-1 text-2xl font-bold">
              Results
            </h2>
            <dl className="mt-5 grid gap-3 sm:grid-cols-3">
              {p.metrics.map((m) => (
                <div key={m.label} className="card p-4">
                  <dd className="font-mono text-2xl font-medium leading-none sm:text-3xl" style={{ color: "var(--lane)" }}>
                    {m.value}
                  </dd>
                  <dt className="mt-2 text-xs leading-snug text-muted">{m.label}</dt>
                </div>
              ))}
            </dl>
            <ul className="mt-6 max-w-2xl space-y-3 text-base leading-relaxed text-muted">
              {p.bullets.map((b) => (
                <li key={b} className="flex gap-3">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--lane)" }} aria-hidden="true" />
                  <span>
                    <Bullet text={b} />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
          <div>
            <h2 className="section-label">stack</h2>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {p.stack.map((s) => (
                <li key={s} className="rounded-md border border-line bg-surface px-2 py-1 font-mono text-xs">
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="section-label">links</h2>
            {hasCodeLinks(p) ? (
              <ul className="mt-3 space-y-2 font-mono text-sm">
                {p.repo && (
                  <li>
                    <a href={p.repo} target="_blank" rel="noreferrer" className="underline decoration-line-strong underline-offset-4 hover:text-accent">
                      GitHub repository
                    </a>
                  </li>
                )}
                {p.live && (
                  <li>
                    <a href={p.live} target="_blank" rel="noreferrer" className="underline decoration-line-strong underline-offset-4 hover:text-accent">
                      Live
                    </a>
                  </li>
                )}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted">
                {inProgress ? "Links will appear when the project ships." : "Write-up only. Ask me about it."}
              </p>
            )}
          </div>
          <div>
            <h2 className="section-label">lanes</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {p.lanes.map((l) => (
                <li key={l} data-lane={l} className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: "var(--lane)" }} aria-hidden="true" />
                  {laneById[l].name}
                  {p.flagshipOf === l && <span className="font-mono text-[10px] text-muted">flagship</span>}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <ProjectNav p={p} />
    </article>
  );
}
