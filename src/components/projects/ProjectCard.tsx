"use client";

import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";
import type { Project } from "@/data/projects";
import { laneById, type LaneId, type Tone } from "@/data/lanes";
import type { Skill } from "@/data/skills";
import type { SimId } from "@/data/types";
import { resolveTech } from "@/data/tech";
import { hasCodeLinks } from "@/lib/projects";
import { SimCanvas } from "@/components/sims/SimCanvas";
import { simTitles } from "@/components/sims/registry";

/** Shared by the three card sizes. */
interface CardProps {
  p: Project;
  /** The lane being browsed, so the case study can step through that lane. */
  lane?: LaneId;
  /** A color picked for this card by the view, used when no lane is being browsed. */
  color?: Tone;
  /** The skill the visitor arrived with. Its tag is marked in the stack. */
  skill?: Skill;
  /** Highlighted because a skill pointed at in Skills is used here. */
  lit?: boolean;
  /** Position in the view, for the staggered entrance. */
  i?: number;
}

const simCaptions: Partial<Record<SimId, string>> = {
  seatsafe: "seats filling under load",
  clinicalrag: "planner vs query-all",
  hashchain: "approvals chaining, a tamper caught",
  hiddendeaths: "finding hidden deaths",
  agentbus: "agent message bus",
  accessmatrix: "access matrix",
  copilot: "same question, two roles",
  chaosrun: "chaos run",
  batching: "batching and the KV cache",
  crashrecover: "crash and recover",
  pipelinerun: "pipeline run",
  orderbook: "order book replay",
};

function href(p: Project, lane?: LaneId) {
  return lane ? `/projects/${p.slug}?lane=${lane}` : `/projects/${p.slug}`;
}

const order = (i?: number) => ({ "--i": i ?? 0 }) as CSSProperties;

function Lanes({ p }: { p: Project }) {
  return (
    <ul className="pj-lanes" aria-label="Lanes">
      {p.lanes.map((l) => (
        <li key={l} data-lane={l}>
          <i aria-hidden="true" />
          {laneById[l].short}
        </li>
      ))}
      {p.paper && <li className="pj-badge">Paper</li>}
      {p.badge && <li className="pj-badge">{p.badge}</li>}
    </ul>
  );
}

function Stack({ p, limit, skill }: { p: Project; limit: number; skill?: Skill }) {
  const hot = (item: string) => Boolean(skill && resolveTech(item).some((t) => t.name === skill.name));
  // The tag the visitor came for is always shown, even on a long stack.
  const items = skill ? [...p.stack].sort((a, b) => Number(hot(b)) - Number(hot(a))) : p.stack;
  const shown = items.slice(0, limit);
  const rest = items.length - shown.length;
  return (
    <ul className="pj-stack" aria-label="Tech stack">
      {shown.map((s) => (
        <li key={s} className={`pj-chip ${hot(s) ? "is-hot" : ""}`}>
          {s}
        </li>
      ))}
      {rest > 0 && (
        <li className="pj-chip-more" title={items.slice(limit).join(", ")}>
          +{rest}
        </li>
      )}
    </ul>
  );
}

function Metrics({ p, limit, cols }: { p: Project; limit: number; cols: number }) {
  const shown = p.metrics.slice(0, limit);
  if (shown.length === 0) return null;
  return (
    <dl className="pj-metrics" data-cols={Math.min(cols, shown.length)}>
      {shown.map((m) => (
        <div key={m.label}>
          <dt>{m.value}</dt>
          <dd>{m.label}</dd>
        </div>
      ))}
    </dl>
  );
}

function Title({ p, lane, cover = true }: { p: Project; lane?: LaneId; cover?: boolean }) {
  return (
    <ViewTransition name={`project-${p.slug}`}>
      <Link href={href(p, lane)} className={cover ? "pj-cover" : undefined}>
        {p.name}
      </Link>
    </ViewTransition>
  );
}

function RepoLinks({ p, small = false }: { p: Project; small?: boolean }) {
  if (!hasCodeLinks(p)) return null;
  return (
    <>
      {p.links!.map((l) => (
        <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={small ? "pj-ghost pj-ghost-sm" : "pj-ghost"}>
          {l.label === "GitHub" ? "Repo" : l.label}
          <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
          </svg>
          <span className="sr-only"> (opens in new tab)</span>
        </a>
      ))}
    </>
  );
}

/**
 * The card a view leads with. `stack` runs top to bottom beside the other top projects;
 * `wide` spreads over the full row at the head of a lane, with the story on the left and
 * the simulation and numbers on the right.
 */
export function LeadCard({ p, lane, color: tone, skill, lit, i, layout, flagship = false }: CardProps & { layout: "stack" | "wide"; flagship?: boolean }) {
  // Inside a lane every card takes that lane's color. Elsewhere a card keeps its own.
  const color = lane ?? tone ?? p.flagshipOf ?? p.lanes[0];
  const sim = p.sim && (
    <div className="pj-sim" data-sim={p.sim}>
      <div className="pj-sim-canvas">
        <SimCanvas id={p.sim} lane={color} title={simTitles[p.sim]} tone="dark" brightLabels />
      </div>
      <p aria-hidden="true">
        <i />
        live simulation{simCaptions[p.sim] ? ` · ${simCaptions[p.sim]}` : ""}
      </p>
    </div>
  );
  const head = (
    <>
      {flagship && <p className="pj-eyebrow">Flagship</p>}
      {layout === "stack" && <Lanes p={p} />}
      <h3 className="pj-name pj-name-lead">
        <Title p={p} lane={lane} />
      </h3>
      {layout === "wide" && <Lanes p={p} />}
      <p className="pj-hook pj-hook-lead">{p.hook}</p>
    </>
  );
  const actions = (
    <div className="pj-actions">
      <Link href={href(p, lane)} className="pj-btn">
        Read the case study <span aria-hidden="true">→</span>
      </Link>
      <RepoLinks p={p} />
    </div>
  );
  return (
    <article className={`pj-card pj-lead pj-in ${lit ? "pj-lit" : ""}`} data-layout={layout} data-lane={color} style={order(i)}>
      {layout === "stack" ? (
        <>
          {head}
          {sim}
          <Metrics p={p} limit={4} cols={4} />
          <Stack p={p} limit={7} skill={skill} />
          {actions}
        </>
      ) : (
        <>
          <div className="pj-lead-col">
            {head}
            <Stack p={p} limit={7} skill={skill} />
            {actions}
          </div>
          <div className="pj-lead-col">
            {sim}
            <Metrics p={p} limit={4} cols={2} />
          </div>
        </>
      )}
    </article>
  );
}

/** A project with its hook and two headline numbers. */
export function MidCard({ p, lane, color, skill, lit, i }: CardProps) {
  return (
    <article className={`pj-card pj-mid pj-in ${lit ? "pj-lit" : ""}`} data-lane={lane ?? color ?? p.lanes[0]} style={order(i)}>
      <Lanes p={p} />
      <h3 className="pj-name">
        <Title p={p} lane={lane} />
      </h3>
      <p className="pj-hook">{p.hook}</p>
      <Metrics p={p} limit={2} cols={2} />
      {skill && <Stack p={p} limit={5} skill={skill} />}
      {hasCodeLinks(p) && (
        <div className="pj-links">
          <RepoLinks p={p} small />
        </div>
      )}
      <span className="pj-more" aria-hidden="true">
        Case study <b>→</b>
      </span>
    </article>
  );
}
