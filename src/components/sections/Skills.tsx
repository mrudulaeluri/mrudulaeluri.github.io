import { skillGroups } from "@/data/skills";
import { experience, type Role } from "@/data/experience";
import { Section } from "@/components/ui/Section";
import { projectsUsingSkill } from "@/lib/projects";
import { SkillTabs, type SkillGroupView } from "./SkillTabs";

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/&/g, " ")
    .trim()
    .replace(/\s+/g, "-");

/** A role as it is named in the status line: its job title, with the course for a teaching role. */
const roleLabel = (r: Role) => (r.course ? `${r.title} (${r.course})` : r.title);

/** At most this many roles are named per skill. */
const MAX_ROLES = 2;

/** The roles whose tech list names the skill, in Experience order. */
function rolesUsing(name: string): Role[] {
  const key = name.toLowerCase();
  return experience.filter((r) => r.tech.some((t) => t.toLowerCase() === key));
}

/** Each group with its skills mapped to projects and roles, in the order they are listed. Computed at build time. */
const groups: SkillGroupView[] = skillGroups.map((g) => ({
  id: g.id,
  title: g.title,
  lane: g.lane ?? "accent",
  dir: slug(g.title),
  skills: g.skills.map((s) => {
      const roles = rolesUsing(s.name);
      const first = roles[0];
      return {
        name: s.name,
        slug: slug(s.name),
        count: projectsUsingSkill(s).length,
        roles: [...new Set(roles.map(roleLabel))].slice(0, MAX_ROLES),
        role: first && { id: first.id, path: `${first.id}.md`, title: roleLabel(first) },
      };
  }),
}));

/**
 * Skills as group tabs over one panel. The data is prepared here on the server;
 * SkillTabs is the interactive part. Styling lives in globals.css (.sk-*).
 */
export function Skills() {
  return (
    <Section
      id="skills"
      intro="Every skill maps to the projects and roles it was used in. Tap one to see its projects."
      introClassName="md:hidden"
    >
      <SkillTabs groups={groups} />
    </Section>
  );
}
