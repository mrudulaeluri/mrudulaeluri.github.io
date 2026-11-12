import { skillGroups } from "@/data/skills";
import { techByName } from "@/data/tech";
import { Section } from "@/components/ui/Section";
import { LaneIcon } from "@/components/ui/LaneIcon";
import { iconKeyFor } from "@/components/ui/IconSprite";
import { projectsUsingSkill } from "@/lib/projects";
import { SkillChip } from "./SkillChip";

const groupIcon: Record<string, React.ReactNode> = {
  code: <path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 4l-4 16" />,
  sparkles: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />,
  chart: <path d="M3 20h18M5 16l4-5 4 3 6-8" />,
  server: <path d="M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01" />,
  layout: <path d="M3 4h18v16H3zM3 9h18M9 9v11" />,
  database: <path d="M3 6c0-1.7 4-3 9-3s9 1.3 9 3-4 3-9 3-9-1.3-9-3Zm0 0v12c0 1.7 4 3 9 3s9-1.3 9-3V6M3 12c0 1.7 4 3 9 3s9-1.3 9-3" />,
  cloud: <path d="M7 18a4 4 0 0 1-.6-7.95A6 6 0 0 1 18 8.5a4.5 4.5 0 0 1-.5 9.5H7Z" />,
  cpu: <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3M6 6h12v12H6zM10 10h4v4h-4z" />,
  trend: <path d="M3 17l5-6 4 3 4-6 5-3M3 21h18M18 5h3v3" />,
};

/** Server-rendered skill cards. Only the chips are client components. */
export function Skills() {
  return (
    <Section
      id="skills"
      intro="Everything here comes from a project stack or the resume. Hover a skill to see where it was used, or click it to filter the projects."
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {skillGroups.map((g) => (
          <article key={g.id} className="card card-static p-5" data-lane={g.lane ?? "accent"}>
            <header className="flex items-center gap-3">
              <span
                className="grid h-9 w-9 place-items-center rounded-lg border"
                style={{
                  borderColor: "color-mix(in oklab, var(--lane) 45%, transparent)",
                  color: "var(--lane)",
                  background: "color-mix(in oklab, var(--lane) 10%, transparent)",
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {groupIcon[g.icon]}
                </svg>
              </span>
              <h3 className="text-lg font-bold">{g.title}</h3>
              {g.lane && <LaneIcon lane={g.lane} size={14} className="ml-auto opacity-50" />}
            </header>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {g.skills.map((s) => (
                <SkillChip key={s.name} name={s.name} iconKey={iconKeyFor(techByName[s.name])} count={projectsUsingSkill(s).length} group={g.title} />
              ))}
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
