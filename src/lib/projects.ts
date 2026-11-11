import { lanes, laneById, type LaneId } from "@/data/lanes";
import { projects, type Project } from "@/data/projects";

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

export function inProgressProjects(): Project[] {
  return visibleProjects.filter((p) => p.status === "in-progress");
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
  return p.status === "shipped" && !p.noPublicCode && Boolean(p.repo || p.live);
}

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
