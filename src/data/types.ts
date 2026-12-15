import type { LaneId } from "./lanes";

export type Status = "shipped" | "in-progress" | "planned";

export type SimId =
  | "seatsafe"
  | "hashchain"
  | "logstream"
  | "batching"
  | "cache"
  | "candles"
  | "abtest"
  | "btree"
  | "orderbook";

export interface ArchNode {
  id: string;
  label: string;
  /** One-line reason for the design choice, shown on hover. */
  why: string;
}

export interface Architecture {
  nodes: ArchNode[];
  edges: [string, string][];
}

export interface Decision {
  title: string;
  detail: string;
  /** Marks the tradeoff bullet from the project bank. */
  tradeoff?: boolean;
}

export interface Metric {
  value: string;
  label: string;
}

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  slug: string;
  /** Short name used on cards and the map. */
  name: string;
  /** Full title used on the case-study page. */
  title: string;
  hook: string;
  /** First lane is the primary lane (where the project orbits on the map). */
  lanes: LaneId[];
  /**
   * The lane this project is the flagship of. A project that leads a second lane is named
   * as that lane's flagship in lanes.ts only, so use isFlagship() to ask about a lane.
   */
  flagshipOf?: LaneId;
  status: Status;
  year: string;
  /** Human-readable date, when the project bank gives one. */
  period?: string;
  stack: string[];
  bullets: [string, string, string];
  tradeoff?: string;
  /** Shown in Top projects, in the order the projects are listed in projects.ts. */
  featured?: boolean;
  /** Public links. Only rendered for shipped projects without noPublicCode. */
  links?: ProjectLink[];
  /** Write-up only, no code links even when shipped. */
  noPublicCode?: boolean;
  sim?: SimId;
  challenge: string;
  architecture: Architecture;
  decisions: Decision[];
  metrics: Metric[];
}
