export type LaneId =
  | "ai"
  | "ml"
  | "fullstack"
  | "backend"
  | "dataeng"
  | "datasci"
  | "cloud"
  | "systems"
  | "quant";

/** A card color: a lane's, the cyan kept for the lead card in Top projects, or a red for a Top card no lane color suits. */
export type Tone = LaneId | "cyan" | "red";

/** Colors for tones that are not lanes. Kept in sync with globals.css. */
export const extraTones: Record<Exclude<Tone, LaneId>, { dark: string; light: string }> = {
  cyan: { dark: "#22d3ee", light: "#0e7490" },
  red: { dark: "#f87171", light: "#b91c1c" },
};

export interface Lane {
  id: LaneId;
  name: string;
  short: string;
  /** Slug of the flagship project for this lane. */
  flagship: string;
  /** One line shown on the map tooltip and lane header. */
  blurb: string;
  /** Hue used for glows and packets on the map. */
  hue: number;
  /** Night Ops color (on deep navy). */
  dark: string;
  /** Blueprint color (on off-white paper). */
  light: string;
}

export const lanes: Lane[] = [
  {
    id: "ai",
    name: "AI & LLM Systems",
    short: "AI & LLM",
    flagship: "enterprise-ai-copilot",
    blurb: "RAG, agents and evaluation on real operational data.",
    hue: 265,
    dark: "#b49cff",
    light: "#5b21b6",
  },
  {
    id: "ml",
    name: "ML Systems & Infra",
    short: "ML Systems",
    flagship: "train-and-serve-llm",
    blurb: "Serving, training at scale and retrieval systems.",
    hue: 239,
    dark: "#818cf8",
    light: "#4338ca",
  },
  {
    id: "fullstack",
    name: "Full-Stack & Product",
    short: "Full-Stack",
    flagship: "skillledger",
    blurb: "Products people use, from the database to the pixel.",
    hue: 145,
    dark: "#4ade80",
    light: "#166534",
  },
  {
    id: "backend",
    name: "Backend & Distributed Systems",
    short: "Backend",
    flagship: "seatsafe",
    blurb: "Consensus, consistency and services that stay up.",
    hue: 225,
    dark: "#7aa2ff",
    light: "#1d4ed8",
  },
  {
    id: "dataeng",
    name: "Data Engineering",
    short: "Data Eng",
    flagship: "hotel-data-warehouse",
    blurb: "Pipelines that move data fast and keep it clean.",
    hue: 45,
    dark: "#fbbf24",
    light: "#854d0e",
  },
  {
    id: "datasci",
    name: "Data Science & Analytics",
    short: "Data Science",
    flagship: "rap-sheet",
    blurb: "Experiments, forecasts and honest statistics.",
    hue: 85,
    dark: "#b5e550",
    light: "#3f6212",
  },
  {
    id: "cloud",
    name: "Cloud & DevOps",
    short: "Cloud",
    flagship: "seatsafe",
    blurb: "Infrastructure as code, observability and SLOs.",
    hue: 200,
    dark: "#38bdf8",
    light: "#0369a1",
  },
  {
    id: "systems",
    name: "Systems & Low-Level",
    short: "Systems",
    flagship: "database-storage-engine",
    blurb: "C++ and the parts of the stack with no safety net.",
    hue: 215,
    dark: "#cbd5e1",
    light: "#475569",
  },
  {
    id: "quant",
    name: "Quant & Finance",
    short: "Quant",
    flagship: "market-simulator",
    blurb: "Order books, backtests and market data that has to be right.",
    hue: 172,
    dark: "#2dd4bf",
    light: "#0f766e",
  },
];

export const laneById = Object.fromEntries(lanes.map((l) => [l.id, l])) as Record<LaneId, Lane>;

/**
 * Lanes that trade colors in the Projects section and on project pages, so AI & LLM and
 * Full-Stack read apart there. Everywhere else each lane keeps its own color.
 * Kept in sync with the override in globals.css.
 */
export const projectLaneSwap: Partial<Record<LaneId, LaneId>> = { ai: "fullstack", fullstack: "ai" };

/** A tone's color as projects show it, for canvases and images that cannot read CSS. */
export function projectToneColor(tone: Tone, theme: "dark" | "light"): string {
  if (tone === "cyan" || tone === "red") return extraTones[tone][theme];
  return laneById[projectLaneSwap[tone] ?? tone][theme];
}
