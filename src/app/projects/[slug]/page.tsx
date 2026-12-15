import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, ViewTransition } from "react";
import { notFound } from "next/navigation";
import { laneById } from "@/data/lanes";
import { site } from "@/data/site";
import { getProject, hasCodeLinks, isFlagship, stripBold, visibleProjects } from "@/lib/projects";
import { Bullet, LaneChip, StatusBadge } from "@/components/ui/Badges";
import { ArchitectureDiagram } from "@/components/case-study/ArchitectureDiagram";
import { ProjectNav } from "@/components/case-study/ProjectNav";
import { StackCard } from "@/components/case-study/StackCard";
import { IconSprite } from "@/components/ui/IconSprite";
import { ResultsGrid } from "@/components/case-study/ResultsGrid";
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

const statusNote: Record<string, string> = {
  "in-progress": "This project is in progress. The design below is how it works and the numbers are what it is built to hit.",
  planned: "This project is planned. The design below is the plan and the numbers are the targets it will be measured against.",
};

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const primary = p.flagshipOf ?? p.lanes[0];
  const note = statusNote[p.status];
  // An entry with no diagram yet is a placeholder: its write-up has not been added.
  const stub = p.architecture.nodes.length === 0;

  return (
    <article className="mx-auto max-w-5xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12" data-lane={primary}>
      <IconSprite />
      <Link href="/#projects" className="link link-quiet font-mono text-xs text-muted">
        {"<-"} back to projects
      </Link>

      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-2">
          {p.lanes.map((l) => (
            <LaneChip key={l} lane={l} small />
          ))}
          <StatusBadge status={p.status} />
          <span className="font-mono text-xs text-muted">{p.period ?? p.year}</span>
          {p.lanes.some((l) => isFlagship(p, l)) && (
            <span className="font-mono text-xs text-muted">
              flagship · {p.lanes.filter((l) => isFlagship(p, l)).map((l) => laneById[l].short).join(", ")}
            </span>
          )}
        </div>
        <p className="mt-5 font-mono text-sm text-muted">{p.title}</p>
        <ViewTransition name={`project-${p.slug}`}>
          <h1 className="display mt-3 max-w-3xl text-4xl sm:text-5xl lg:text-[3.4rem]">{p.hook}</h1>
        </ViewTransition>
        {note && !stub && <p className="mt-5 max-w-2xl rounded-lg border border-dashed border-line px-4 py-2.5 text-sm text-muted">{note}</p>}
      </header>

      {p.sim && (
        <div className="card card-static mt-8 h-56 overflow-hidden sm:h-64">
          <Suspense>
            <SimCanvas id={p.sim} lane={primary} title={simTitles[p.sim]} />
          </Suspense>
        </div>
      )}

      {stub ? (
        <p className="mt-12 max-w-2xl rounded-lg border border-dashed border-line px-4 py-3 text-base text-muted">
          The write-up for this project is on its way.
        </p>
      ) : (
      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_280px]">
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
              <Suspense>
                <ArchitectureDiagram arch={p.architecture} lane={primary} />
              </Suspense>
            </div>
          </section>

          <section aria-labelledby="decisions">
            <p className="section-label">03</p>
            <h2 id="decisions" className="mt-1 text-2xl font-bold">
              Key decisions
            </h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {p.decisions.map((d) => (
                <li key={d.title} tabIndex={0} className={`card p-4 outline-none ${d.tradeoff ? "sm:col-span-2" : ""}`}>
                  {d.tradeoff && (
                    <p className="section-label mb-1" style={{ color: "var(--lane)" }}>
                      tradeoff
                    </p>
                  )}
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
            <Suspense>
              <ResultsGrid metrics={p.metrics} />
            </Suspense>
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

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <StackCard p={p} />
          <div className="card card-static p-5">
            <h2 className="text-lg font-bold">Links</h2>
            {hasCodeLinks(p) ? (
              <ul className="mt-3 space-y-2 font-mono text-sm">
                {p.links!.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} target="_blank" rel="noreferrer" className="link">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted">
                {p.status === "shipped" ? "Write-up only. Ask me about it." : "Links will appear when the project ships."}
              </p>
            )}
          </div>
          <div className="card card-static p-5">
            <h2 className="text-lg font-bold">Lanes</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {p.lanes.map((l) => (
                <li key={l} data-lane={l} className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: "var(--lane)" }} aria-hidden="true" />
                  {laneById[l].name}
                  {isFlagship(p, l) && <span className="font-mono text-[10px] text-muted">flagship</span>}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
      )}

      <ProjectNav p={p} />
    </article>
  );
}
