import { lanes, type LaneId } from "@/data/lanes";
import { laneCounts, laneEdges, visibleProjects } from "@/lib/projects";

export interface LaneNode {
  id: LaneId;
  index: number;
  /** Normalized position in a unit square. */
  nx: number;
  ny: number;
  count: number;
  label: string;
}

export interface ProjectNode {
  slug: string;
  name: string;
  lane: LaneId;
  lanes: LaneId[];
  laneIndex: number;
  orbit: number;
  angle0: number;
  speed: number;
}

export interface LaneEdge {
  a: number;
  b: number;
  aId: LaneId;
  bId: LaneId;
  weight: number;
  /** Which lane color packets take: alternates so both colors appear. */
  colorFrom: LaneId;
}

export interface MapGraph {
  laneNodes: LaneNode[];
  projectNodes: ProjectNode[];
  edges: LaneEdge[];
}

const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/** Builds the static layout for the Systems Map. Positions are normalized to a unit square. */
export function buildGraph(): MapGraph {
  const n = lanes.length;
  const laneNodes: LaneNode[] = lanes.map((l, i) => {
    const angle = -Math.PI / 2 + (i / n) * Math.PI * 2;
    const r = 0.315 + (i % 2 === 0 ? 0.02 : -0.025);
    return {
      id: l.id,
      index: i,
      nx: 0.5 + Math.cos(angle) * r,
      ny: 0.5 + Math.sin(angle) * r,
      count: laneCounts[l.id],
      label: l.short,
    };
  });

  const perLane: Record<string, number> = {};
  const projectNodes: ProjectNode[] = visibleProjects.map((p, i) => {
    const lane = p.lanes[0];
    const k = (perLane[lane] = (perLane[lane] ?? 0) + 1);
    return {
      slug: p.slug,
      name: p.name,
      lane,
      lanes: p.lanes,
      laneIndex: lanes.findIndex((l) => l.id === lane),
      orbit: 1 + (k % 3) * 0.42,
      angle0: i * GOLDEN,
      speed: (0.12 + (k % 3) * 0.05) * (k % 2 === 0 ? 1 : -1),
    };
  });

  const edges: LaneEdge[] = laneEdges().map((e, i) => ({
    a: lanes.findIndex((l) => l.id === e.a),
    b: lanes.findIndex((l) => l.id === e.b),
    aId: e.a,
    bId: e.b,
    weight: e.weight,
    colorFrom: i % 2 === 0 ? e.a : e.b,
  }));

  return { laneNodes, projectNodes, edges };
}

/** Point on a quadratic bezier. */
export function quad(
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  t: number,
): [number, number] {
  const mt = 1 - t;
  return [mt * mt * x0 + 2 * mt * t * cx + t * t * x1, mt * mt * y0 + 2 * mt * t * cy + t * t * y1];
}
