"use client";

import { useRef, type KeyboardEvent } from "react";
import { lanes, laneById } from "@/data/lanes";
import type { Project } from "@/data/projects";
import type { Skill } from "@/data/skills";
import {
  drawnAsBuilt,
  featuredProjects,
  isFlagship,
  laneCounts,
  projectUsesSkill,
  projectsForLane,
  projectsUsingSkill,
  skillByName,
} from "@/lib/projects";
import { useUI, type LaneFilter } from "@/components/providers/UIProvider";
import { Section } from "@/components/ui/Section";
import { LeadCard, MidCard, SmallCard } from "./ProjectCard";

const tabs: { id: LaneFilter; label: string; count?: number }[] = [
  { id: "all", label: "Top projects" },
  ...lanes.map((l) => ({ id: l.id as LaneFilter, label: l.short, count: laneCounts[l.id] })),
];

const built = drawnAsBuilt;
const projectsWord = (n: number) => `${n} ${n === 1 ? "project" : "projects"}`;

/**
 * Projects. It opens on the top projects, and the pill tabs switch to one lane at a time:
 * the lane's lead project across the full row, then everything else in it on a shelf.
 * Arriving from Skills replaces the view with the projects that use that skill.
 */
export function ProjectLab() {
  const { lane, setLane, skillFilter, setSkillFilter, skillHighlight } = useUI();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const skill = skillFilter ? skillByName(skillFilter) : undefined;
  const hi = skillHighlight ? skillByName(skillHighlight) : undefined;
  const lit = (p: Project) => Boolean(hi && projectUsesSkill(p, hi));
  const selected = skill ? -1 : tabs.findIndex((t) => t.id === lane);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const at = tabRefs.current.findIndex((el) => el === document.activeElement);
    if (at < 0) return;
    const to =
      e.key === "ArrowRight" ? (at + 1) % tabs.length
      : e.key === "ArrowLeft" ? (at - 1 + tabs.length) % tabs.length
      : e.key === "Home" ? 0
      : e.key === "End" ? tabs.length - 1
      : -1;
    if (to < 0) return;
    e.preventDefault();
    tabRefs.current[to]?.focus();
  };

  return (
    <Section id="projects">
      <div className="pj-board" data-lane={skill || lane === "all" ? "accent" : lane}>
        {skill && (
          <div className="pj-filter">
            <span className="pj-filter-from">From Skills</span>
            <h3>
              Projects using
              <span className="pj-token">
                {skill.name}
                <button type="button" aria-label={`Clear the ${skill.name} filter`} onClick={() => setSkillFilter(null)}>
                  ×
                </button>
              </span>
            </h3>
            <span className="pj-filter-count">{projectsWord(projectsUsingSkill(skill).length)}</span>
            <button type="button" className="pj-filter-back" onClick={() => setSkillFilter(null)}>
              Back to Top projects
            </button>
          </div>
        )}

        <div className={`pj-tabs ${skill ? "is-dim" : ""}`} role="tablist" aria-label="Projects by lane" onKeyDown={onKey}>
          {tabs.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`pj-tab-${t.id}`}
              className="pj-tab"
              data-lane={t.id === "all" ? "accent" : t.id}
              aria-selected={i === selected}
              aria-controls="pj-view"
              tabIndex={i === Math.max(selected, 0) ? 0 : -1}
              onClick={() => setLane(t.id)}
            >
              {t.id === "all" ? <span aria-hidden="true">★</span> : <i aria-hidden="true" />}
              {t.label}
              {t.count !== undefined && (
                <small>
                  {t.count}
                  <span className="sr-only"> projects</span>
                </small>
              )}
            </button>
          ))}
        </div>

        <div
          key={skill ? `skill:${skill.name}` : lane}
          id="pj-view"
          className="pj-view"
          role="tabpanel"
          aria-labelledby={skill ? undefined : `pj-tab-${lane}`}
          aria-label={skill ? `Projects using ${skill.name}` : undefined}
        >
          {skill ? <SkillView skill={skill} lit={lit} /> : lane === "all" ? <TopView lit={lit} /> : <LaneView lane={lane} lit={lit} />}
        </div>
      </div>
    </Section>
  );
}

type Lit = (p: Project) => boolean;

/** The lead project on the left, the rest stacked beside it and, past three, in a row below. */
function TopView({ lit }: { lit: Lit }) {
  const [lead, ...others] = featuredProjects();
  if (!lead) return null;
  const side = others.slice(0, others.length <= 3 ? 3 : 2);
  const below = others.slice(side.length);
  return (
    <>
      <div className="pj-top">
        <LeadCard p={lead} layout="stack" lit={lit(lead)} i={0} />
        <div className="pj-side">
          {side.map((p, i) => (
            <MidCard key={p.slug} p={p} lit={lit(p)} i={i + 1} />
          ))}
        </div>
      </div>
      {below.length > 0 && (
        <div className="pj-row">
          {below.map((p, i) => (
            <MidCard key={p.slug} p={p} lit={lit(p)} i={side.length + i + 1} />
          ))}
        </div>
      )}
    </>
  );
}

/**
 * One lane. A built project always leads: the lane's flagship if it is built, otherwise
 * the first built project in the lane. A flagship that is still a plan stays on the shelf,
 * dashed like every other plan. Built work comes before plans on the shelf.
 */
function LaneView({ lane, lit }: { lane: Exclude<LaneFilter, "all">; lit: Lit }) {
  const all = projectsForLane(lane);
  const flagship = all.find((p) => isFlagship(p, lane));
  const lead = flagship && built(flagship) ? flagship : all.find(built);
  const rest = all.filter((p) => p !== lead);
  const shelf = [
    ...rest.filter((p) => built(p) && p.featured),
    ...rest.filter((p) => built(p) && !p.featured),
    ...rest.filter((p) => !built(p)).sort((a, b) => Number(b === flagship) - Number(a === flagship)),
  ];
  return (
    <>
      <div className="pj-lanehead">
        <h3>{laneById[lane].name}</h3>
        <span>{projectsWord(all.length)}</span>
      </div>
      {lead && <LeadCard p={lead} lane={lane} layout="wide" flagship={lead === flagship} lit={lit(lead)} i={0} />}
      {shelf.length > 0 && (
        <div className="pj-shelf">
          {shelf.map((p, i) =>
            built(p) && p.featured ? (
              <MidCard key={p.slug} p={p} lane={lane} lit={lit(p)} i={i + 1} />
            ) : (
              <SmallCard key={p.slug} p={p} lane={lane} flagship={p === flagship} lit={lit(p)} i={i + 1} />
            ),
          )}
        </div>
      )}
    </>
  );
}

/** Every project that uses the skill, built ones first, each with the skill marked in its stack. */
function SkillView({ skill, lit }: { skill: Skill; lit: Lit }) {
  const list = [...projectsUsingSkill(skill)].sort((a, b) => Number(built(b)) - Number(built(a)));
  return (
    <div className="pj-shelf pj-shelf-flush">
      {list.map((p, i) =>
        built(p) ? (
          <MidCard key={p.slug} p={p} skill={skill} lit={lit(p)} i={i} />
        ) : (
          <SmallCard key={p.slug} p={p} skill={skill} lit={lit(p)} i={i} />
        ),
      )}
    </div>
  );
}
