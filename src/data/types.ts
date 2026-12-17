import type { LaneId } from "./lanes";

export type Status = "shipped" | "in-progress";

export type SimId =
  | "seatsafe"
  | "clinicalrag"
  | "hashchain"
  | "hiddendeaths"
  | "agentbus"
  | "accessmatrix"
  | "copilot"
  | "chaosrun"
  | "crashrecover"
  | "pipelinerun"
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
  /** The featured box's tag, when "the tradeoff" does not fit. */
  tag?: string;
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
  /** One line that answers the hook. Shown right under it on the project's page. */
  answer?: string;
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
  /** Team and what I owned, when the project was not solo. Shown under the hook on its page. */
  role?: string;
  stack: string[];
  bullets: [string, string, string];
  tradeoff?: string;
  /** Place in Top projects, starting at 1. Omit to leave the project out of Top projects. */
  featured?: number;
  /** Public links. Only rendered for shipped projects without noPublicCode. */
  links?: ProjectLink[];
  /** Write-up only, no code links even when shipped. */
  noPublicCode?: boolean;
  sim?: SimId;
  challenge: string;
  architecture: Architecture;
  decisions: Decision[];
  metrics: Metric[];
  /**
   * The line quoted under Challenge and the one that opens Architecture. Without these
   * the page falls back to the second and first bullets.
   */
  asides?: { challenge?: string; architecture?: string };
  /** Points listed with arrows under the architecture diagram. */
  architecturePoints?: string[];
  /** The stack card's own grouping, for when the catalog's four categories do not fit. */
  stackGroups?: { title: string; items: string[] }[];
  /** Bugs the project's own testing caught. Shown as their own section. */
  bugs?: { title: string; detail: string }[];
  /** Heading for the bugs section when "Bugs our testing caught" does not fit. */
  bugsTitle?: string;
  /** A paper rather than a build: the page swaps its section names and has no bugs section, and its card shows a Paper badge. */
  paper?: boolean;
  /** A small badge on the card and page header, such as "New". Only where asked for: status is never shown otherwise. */
  badge?: string;
  /** The words of the subtitle to color. Defaults to its first word. */
  highlight?: string;
  /** Findings in full sentences. When given, the page lists these under Results in place of the bullets. */
  results?: string[];
}
