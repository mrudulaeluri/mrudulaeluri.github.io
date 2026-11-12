"use client";

import { TechIcon } from "@/components/ui/TechIcon";
import { useUI } from "@/components/providers/UIProvider";

export interface SkillChipProps {
  name: string;
  iconKey?: string;
  /** Number of projects whose stack uses the skill. Zero means it comes from the resume. */
  count: number;
  group: string;
}

export function SkillChip({ name, iconKey, count, group }: SkillChipProps) {
  const { setSkillHighlight, focusSkill } = useUI();
  const tipId = `skill-tip-${name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;
  const resumeOnly = count === 0;
  return (
    <button
      type="button"
      className="skill"
      aria-describedby={tipId}
      onMouseEnter={() => setSkillHighlight(name)}
      onMouseLeave={() => setSkillHighlight(null)}
      onFocus={() => setSkillHighlight(name)}
      onBlur={() => setSkillHighlight(null)}
      onClick={() => {
        if (count > 0) focusSkill(name);
      }}
      aria-label={`${name}, ${group}. ${resumeOnly ? "On the resume." : `Used in ${count} project${count === 1 ? "" : "s"}. Filter projects.`}`}
    >
      <TechIcon iconKey={iconKey} label={name} />
      <span>{name}</span>
      <span id={tipId} role="tooltip" className="skill-tip">
        {resumeOnly ? "on the resume" : `used in ${count} project${count === 1 ? "" : "s"}`}
      </span>
    </button>
  );
}
