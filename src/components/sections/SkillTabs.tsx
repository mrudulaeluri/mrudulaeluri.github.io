"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useUI } from "@/components/providers/UIProvider";
import { usePrefersReducedMotion } from "@/lib/hooks";

export interface SkillView {
  name: string;
  /** The name as it is typed in the status line. */
  slug: string;
  /** Number of projects whose stack uses the skill. */
  count: number;
  /** Job titles of up to two roles in Experience that used the skill. Empty when none did. */
  roles: string[];
  /** Id and file path of the first of those roles, which a skill with no project opens. */
  role?: { id: string; path: string; title: string };
}

export interface SkillGroupView {
  id: string;
  title: string;
  /** Lane whose color the tab, the panel shadow and the skills take. */
  lane: string;
  /** The group as a folder name in the status line. */
  dir: string;
  skills: SkillView[];
}

const EASE = [0.25, 1, 0.5, 1] as const;

const projectsWord = (n: number) => `${n} project${n === 1 ? "" : "s"}`;

/** True when a project or a role lists the skill. A skill with neither says nothing. */
const isMapped = (s: SkillView) => s.count > 0 || s.roles.length > 0;

/** Where a skill was used, for the status line: its project count, then its roles. */
function usage(s: SkillView): string {
  const jobs = s.roles.length > 0 ? `experience as ${s.roles.join(", ")}` : null;
  if (s.count === 0) return `${jobs} · click to see the role`;
  return [`used in ${projectsWord(s.count)}`, jobs, `click to see the project${s.count === 1 ? "" : "s"}`].filter(Boolean).join(" · ");
}

/** The same, as a sentence for screen readers. */
function usageLabel(s: SkillView): string {
  const jobs = s.roles.length > 0 ? ` Used as ${s.roles.join(" and ")}.` : "";
  if (s.count === 0) return `${s.name}.${jobs}${s.role ? " Show the role in Experience." : ""}`;
  return `${s.name}. Used in ${projectsWord(s.count)}.${jobs} Show the project${s.count === 1 ? "" : "s"} in Projects.`;
}

/**
 * Skills as group tabs: nine pill tabs over one panel that lists the open group's skills,
 * with a terminal line along the bottom that answers whichever skill is pointed at: how
 * many projects used it and which roles in Experience did.
 * A skill used in a project filters the Project Lab when clicked; one that only a role
 * lists opens that role in Experience.
 * Tabs follow the manual-activation pattern: arrows move, Enter or Space selects.
 */
export function SkillTabs({ groups }: { groups: SkillGroupView[] }) {
  const { setSkillHighlight, focusSkill, focusRole } = useUI();
  const reduced = usePrefersReducedMotion();
  const [openId, setOpenId] = useState(groups[0].id);
  // The panel only animates in after a switch, never on first paint.
  const [switched, setSwitched] = useState(false);
  const [pointed, setPointed] = useState<string | null>(null);
  const [launched, setLaunched] = useState<string | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const open = groups.find((g) => g.id === openId) ?? groups[0];
  const skillNamed = (name: string | null) => open.skills.find((s) => s.name === name);

  const select = (id: string, tab: HTMLElement) => {
    if (id !== openId) setSwitched(true);
    setOpenId(id);
    setPointed(null);
    setLaunched(null);
    // On phones the tabs are one swipeable row: bring the chosen one to the middle.
    const row = rowRef.current;
    if (row && row.scrollWidth > row.clientWidth) {
      row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: reduced ? "instant" : "smooth" });
    }
  };

  const onTabKey = (e: React.KeyboardEvent) => {
    const tabs = Array.from(rowRef.current?.querySelectorAll<HTMLElement>('[role="tab"]') ?? []);
    const i = tabs.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    let to = i;
    if (e.key === "ArrowRight") to = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft") to = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = tabs.length - 1;
    else return;
    e.preventDefault();
    tabs[to].focus();
  };

  const point = (name: string | null) => {
    setPointed(name);
    setSkillHighlight(name);
  };

  const launch = (skill: SkillView) => {
    if (skill.count === 0 && !skill.role) return;
    setLaunched(skill.name);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLaunched(null), 2500);
    if (skill.count > 0) focusSkill(skill.name);
    else if (skill.role) focusRole(skill.role.id);
  };

  // The status line: the skill just clicked, else the one pointed at, else the open group.
  const going = skillNamed(launched);
  const pointedSkill = going ? undefined : skillNamed(pointed);
  const peek = pointedSkill && isMapped(pointedSkill) ? pointedSkill : undefined;
  let command = `ls skills/${open.dir}`;
  let answer = "point at a skill to see where I used it";
  if (going && going.count > 0) {
    command = `open projects --filter ${going.slug}`;
    answer = `jumping to Projects, filtered to ${going.name}`;
  } else if (going?.role) {
    command = `open experience/${going.role.path}`;
    answer = `jumping to Experience, ${going.role.title}`;
  } else if (peek) {
    command = `grep -l ${peek.slug} projects/ experience/`;
    answer = usage(peek);
  }
  const idle = !going && !peek;

  return (
    <>
      <motion.div ref={rowRef} layoutScroll role="tablist" aria-label="Skill groups" className="sk-tabs" onKeyDown={onTabKey}>
        {groups.map((g) => {
          const selected = g.id === open.id;
          return (
            <button
              key={g.id}
              type="button"
              role="tab"
              id={`sk-tab-${g.id}`}
              className="sk-tab"
              data-lane={g.lane}
              aria-selected={selected}
              aria-controls="sk-panel"
              tabIndex={selected ? 0 : -1}
              onClick={(e) => select(g.id, e.currentTarget)}
            >
              {selected && (
                <motion.span
                  layoutId="sk-tab-fill"
                  className="sk-tab-fill"
                  transition={reduced ? { duration: 0 } : { duration: 0.18, ease: EASE }}
                  aria-hidden="true"
                />
              )}
              <i aria-hidden="true" />
              <span>{g.title}</span>
            </button>
          );
        })}
      </motion.div>

      <div id="sk-panel" role="tabpanel" aria-labelledby={`sk-tab-${open.id}`} className="sk-panel" data-lane={open.lane}>
        <div key={open.id} className={`sk-body ${switched ? "is-in" : ""}`}>
          <div className="sk-head">
            <h3 className="sk-title">
              <i aria-hidden="true" />
              {open.title}
            </h3>
            <span className="sk-tools">
              {open.skills.length} tool{open.skills.length === 1 ? "" : "s"}
            </span>
          </div>
          <ul className="sk-list">
            {open.skills.map((s) => {
              return (
                <li key={s.name}>
                  <button
                    type="button"
                    className="sk-chip"
                    aria-disabled={!isMapped(s) || undefined}
                    aria-label={usageLabel(s)}
                    onMouseEnter={() => point(s.name)}
                    onMouseLeave={() => point(null)}
                    onFocus={() => point(s.name)}
                    onBlur={() => point(null)}
                    onClick={() => launch(s)}
                  >
                    {s.name}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="sk-term" aria-hidden="true">
          <span className="sk-term-prompt">$</span> <span className="sk-term-cmd">{command}</span>{" "}
          <span className={idle ? "sk-term-out" : "sk-term-out is-hot"}>
            <span className="sk-term-sep">{idle ? "·" : "→"}</span> {answer}
          </span>
          {idle && <span className="sk-term-cursor" />}
        </p>
      </div>
    </>
  );
}
