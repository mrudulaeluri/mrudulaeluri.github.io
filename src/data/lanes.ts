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
    flagship: "llm-inference-server",
    blurb: "Serving, training at scale and retrieval systems.",
    hue: 300,
    dark: "#ec8cf6",
    light: "#9d174d",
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
    flagship: "market-data-pipeline",
    blurb: "Pipelines that move data fast and keep it clean.",
    hue: 45,
    dark: "#fbbf24",
    light: "#854d0e",
  },
  {
    id: "datasci",
    name: "Data Science & Analytics",
    short: "Data Science",
    flagship: "restaurant-demand-forecasting",
    blurb: "Experiments, forecasts and honest statistics.",
    hue: 85,
    dark: "#b5e550",
    light: "#3f6212",
  },
  {
    id: "cloud",
    name: "Cloud & DevOps",
    short: "Cloud",
    flagship: "skillledger",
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
    hue: 350,
    dark: "#fb7185",
    light: "#be123c",
  },
  {
    id: "quant",
    name: "Quant & Finance",
    short: "Quant",
    flagship: "lob-matching-engine",
    blurb: "Order books, backtests and market data that has to be right.",
    hue: 172,
    dark: "#2dd4bf",
    light: "#0f766e",
  },
];

export const laneById = Object.fromEntries(lanes.map((l) => [l.id, l])) as Record<LaneId, Lane>;
