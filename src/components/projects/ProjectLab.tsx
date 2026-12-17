"use client";

import { useRef, type KeyboardEvent } from "react";
import { lanes, laneById, type LaneId, type Tone } from "@/data/lanes";
import type { Project } from "@/data/projects";
import type { Skill } from "@/data/skills";
import {
  featuredProjects,
  isFlagship,
  projectUsesSkill,
  projectsForLane,
  projectsUsingSkill,
  skillByName,
} from "@/lib/projects";
import { useUI, type LaneFilter } from "@/components/providers/UIProvider";
import { Section } from "@/components/ui/Section";
import { LeadCard, MidCard } from "./ProjectCard";

const tabs: { id: LaneFilter; label: string }[] = [
  { id: "all", label: "Top projects" },
  ...lanes.map((l) => ({ id: l.id as LaneFilter, label: l.short })),
];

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

/**
 * The lead project on the left, a column of cards beside it and the rest in rows below.
 * Top projects and every lane but Quant are laid out this way.
 */
function Board({
  lead,
  others,
  side: sideCount,
  lit,
  lane,
  color,
  flagship = false,
}: {
  lead: Project;
  others: Project[];
  /** How many cards sit beside the lead. */
  side: number;
  lit: Lit;
  /** Inside a lane every card takes that lane's color and links back to it. */
  lane?: LaneId;
  color?: (p: Project) => Tone | undefined;
  flagship?: boolean;
}) {
  const side = others.slice(0, sideCount);
  const below = others.slice(side.length);
  return (
    <>
      <div className="pj-top">
        <LeadCard p={lead} layout="stack" lane={lane} color={color?.(lead)} flagship={flagship} lit={lit(lead)} i={0} />
        <div className="pj-side">
          {side.map((p, i) => (
            <MidCard key={p.slug} p={p} lane={lane} color={color?.(p)} lit={lit(p)} i={i + 1} />
          ))}
        </div>
      </div>
      {below.length > 0 && (
        // Two columns that stack on their own, so a short card isn't followed by a gap the
        // height of its taller neighbor. On a phone the columns dissolve and `order` keeps the
        // cards in list order.
        <div className="pj-row">
          {[0, 1].map((col) => (
            <div key={col} className="pj-col">
              {below.map((p, i) =>
                i % 2 === col ? (
                  <div key={p.slug} className="pj-cell" style={{ order: i }}>
                    <MidCard p={p} lane={lane} color={color?.(p)} lit={lit(p)} i={side.length + i + 1} />
                  </div>
                ) : null,
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/** The top projects: the lead on the left, the rest stacked beside it and, past three, in a row below. */
function TopView({ lit }: { lit: Lit }) {
  const top = featuredProjects();
  const [lead, ...others] = top;
  if (!lead) return null;
  // Every top project gets its own color: the first of its lanes that no earlier card took.
  // The blues (Backend, Cloud), teal (Quant) and slate (Systems) are kept out of this view,
  // and the lead card takes a cyan that no lane uses.
  const taken = new Set<LaneId>(["backend", "cloud", "quant", "systems"]);
  const colors = new Map<string, Tone>([[lead.slug, "cyan"]]);
  // Lane colors that read as one (as projects show them): ML's indigo and Full-Stack's violet,
  // AI's green and Data Science's olive. Taking one takes both; when none is left, red.
  const alike: Partial<Record<LaneId, LaneId>> = { ml: "fullstack", fullstack: "ml", ai: "datasci", datasci: "ai" };
  for (const p of others) {
    const lane = p.lanes.find((l) => !taken.has(l)) ?? lanes.find((l) => !taken.has(l.id))?.id;
    if (!lane) {
      colors.set(p.slug, "red");
      continue;
    }
    taken.add(lane);
    const twin = alike[lane];
    if (twin) taken.add(twin);
    colors.set(p.slug, lane);
  }
  return <Board lead={lead} others={others} side={others.length <= 3 ? 3 : 2} lit={lit} color={(p) => colors.get(p.slug)} />;
}

/**
 * One lane, led by its flagship, with the rest in the order they are listed in projects.ts.
 * Lanes are laid out like Top projects: the flagship on the left, two cards beside it and
 * the rest below. A lane with a single project shows it across the full row.
 */
function LaneView({ lane, lit }: { lane: Exclude<LaneFilter, "all">; lit: Lit }) {
  const all = projectsForLane(lane);
  const flagship = all.find((p) => isFlagship(p, lane));
  const lead = flagship ?? all[0];
  const others = all.filter((p) => p !== lead);
  return (
    <>
      <div className="pj-lanehead">
        <h3>{laneById[lane].name}</h3>
      </div>
      {lead && others.length === 0 && (
        <LeadCard p={lead} lane={lane} layout="wide" flagship={lead === flagship} lit={lit(lead)} i={0} />
      )}
      {lead && others.length > 0 && <Board lead={lead} others={others} side={2} lit={lit} lane={lane} flagship={lead === flagship} />}
    </>
  );
}

/** Every project that uses the skill, each with the skill marked in its stack. */
function SkillView({ skill, lit }: { skill: Skill; lit: Lit }) {
  return (
    <div className="pj-shelf pj-shelf-flush">
      {projectsUsingSkill(skill).map((p, i) => (
        <MidCard key={p.slug} p={p} skill={skill} lit={lit(p)} i={i} />
      ))}
    </div>
  );
}
