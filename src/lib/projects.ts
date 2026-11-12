import { lanes, laneById, type LaneId } from "@/data/lanes";
import { projects, type Project } from "@/data/projects";
import { resolveTech, tech, type Tech, type TechCategory } from "@/data/tech";
import { skillGroups, type Skill } from "@/data/skills";
import type { Status } from "@/data/types";

export const visibleProjects: Project[] = projects;

export function getProject(slug: string): Project | undefined {
  return visibleProjects.find((p) => p.slug === slug);
}

export function projectsForLane(laneId: LaneId): Project[] {
  return visibleProjects.filter((p) => p.lanes.includes(laneId));
}

/** Flagship first (if it exists and is visible), then supporting projects in bank order. */
export function laneView(laneId: LaneId): { flagship?: Project; supporting: Project[] } {
  const all = projectsForLane(laneId);
  const flagship = all.find((p) => p.flagshipOf === laneId);
  const supporting = all.filter((p) => p !== flagship);
  return { flagship, supporting };
}

/** Up to four featured projects. Shipped only, flagships first, then bank order. */
export function featuredProjects(limit = 4): Project[] {
  return visibleProjects
    .filter((p) => p.status === "shipped" && p.featured)
    .sort((a, b) => Number(Boolean(b.flagshipOf)) - Number(Boolean(a.flagshipOf)))
    .slice(0, limit);
}

export function projectsByStatus(status: Status): Project[] {
  return visibleProjects.filter((p) => p.status === status);
}

export const laneCounts: Record<LaneId, number> = Object.fromEntries(
  lanes.map((l) => [l.id, projectsForLane(l.id).length]),
) as Record<LaneId, number>;

/** Lane pairs that share at least one project, with the number of shared projects. */
export function laneEdges(): { a: LaneId; b: LaneId; weight: number }[] {
  const map = new Map<string, { a: LaneId; b: LaneId; weight: number }>();
  for (const p of visibleProjects) {
    for (let i = 0; i < p.lanes.length; i++) {
      for (let j = i + 1; j < p.lanes.length; j++) {
        const [a, b] = [p.lanes[i], p.lanes[j]].sort() as [LaneId, LaneId];
        const key = `${a}|${b}`;
        const e = map.get(key) ?? { a, b, weight: 0 };
        e.weight += 1;
        map.set(key, e);
      }
    }
  }
  return [...map.values()];
}

/** Previous and next project within a lane, wrapping around. */
export function laneNeighbors(slug: string, laneId: LaneId): { prev?: Project; next?: Project } {
  const list = projectsForLane(laneId);
  const i = list.findIndex((p) => p.slug === slug);
  if (i < 0 || list.length < 2) return {};
  return { prev: list[(i - 1 + list.length) % list.length], next: list[(i + 1) % list.length] };
}

export function primaryLane(p: Project) {
  return laneById[p.lanes[0]];
}

export function hasCodeLinks(p: Project): boolean {
  return p.status === "shipped" && !p.noPublicCode && Boolean(p.links && p.links.length > 0);
}

export const statusLabel: Record<Status, string> = {
  shipped: "Shipped",
  "in-progress": "In Progress",
  planned: "Planned",
};

/** Splits a bank bullet on **bold** markers for rendering. */
export function splitBold(text: string): { text: string; bold: boolean }[] {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("**") ? { text: part.slice(2, -2), bold: true } : { text: part, bold: false },
    );
}

export function stripBold(text: string): string {
  return text.replace(/\*\*/g, "");
}

/** True when a project's stack (or an explicit slug list) uses the skill. */
export function projectUsesSkill(p: Project, skill: Skill): boolean {
  if (skill.slugs?.includes(p.slug)) return true;
  return p.stack.some((item) => resolveTech(item).some((t) => t.name === skill.name));
}

const usageCache = new Map<string, Project[]>();

/** Projects that use a skill. Computed once per skill and cached, since the data is static. */
export function projectsUsingSkill(skill: Skill): Project[] {
  let list = usageCache.get(skill.name);
  if (!list) {
    list = visibleProjects.filter((p) => projectUsesSkill(p, skill));
    usageCache.set(skill.name, list);
  }
  return list;
}

const skillIndex = new Map<string, Skill>();
for (const g of skillGroups) for (const s of g.skills) skillIndex.set(s.name, s);

export function skillByName(name: string): Skill | undefined {
  return skillIndex.get(name);
}

/** Canonical tech entries for a project's stack, grouped for the case-study stack card. */
export function groupedStack(p: Project): { category: TechCategory; items: { label: string; tech?: Tech }[] }[] {
  const order: TechCategory[] = ["Languages", "Frameworks", "Data", "Infrastructure"];
  const buckets = new Map<TechCategory, { label: string; tech?: Tech }[]>(order.map((c) => [c, []]));
  const seen = new Set<string>();
  for (const item of p.stack) {
    const matches = resolveTech(item);
    if (matches.length === 0) {
      buckets.get("Frameworks")!.push({ label: item });
      continue;
    }
    // Keep the original label when it is more specific than the canonical name (e.g. "AWS ECS Fargate").
    const t = matches[0];
    const label = t.aliases?.some((a) => a.toLowerCase() === item.toLowerCase()) && item.length > t.name.length ? item : t.name;
    const key = `${t.category}:${label}`;
    if (seen.has(key)) continue;
    seen.add(key);
    buckets.get(t.category)!.push({ label, tech: t });
  }
  return order.map((category) => ({ category, items: buckets.get(category)! })).filter((g) => g.items.length > 0);
}

/** Stack strings that no catalog entry covers. Used by the predeploy check. */
export function uncataloguedStack(): string[] {
  const names = new Set(tech.map((t) => t.name.toLowerCase()));
  const out = new Set<string>();
  for (const p of visibleProjects) for (const s of p.stack) if (resolveTech(s).length === 0 && !names.has(s.toLowerCase())) out.add(s);
  return [...out];
}
