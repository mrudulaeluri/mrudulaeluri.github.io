import type { HandSpec, Layout } from "../HandDiagram";

/**
 * ClinicalRAG: the question goes to a planner that never calls an LLM (classifier, plan
 * enumerator, order rule, probes, cost model, executor with its evidence check). The
 * executor runs the cheapest plan against the ICD graph, DuckDB and the note index, then
 * hands budgeted evidence to the Llama answerer. The workload generator and experiment
 * runner sit outside, as offline evaluation.
 */

const desktop: Layout = (() => {
  const src = [
    { id: "icd", x: 40, w: 200 },
    { id: "duckdb", x: 330, w: 190 },
    { id: "notes", x: 610, w: 180 },
  ];
  return {
    label: 14,
    w: 1044,
    h: 770,
    top: 18,
    frame: { x: 20, y: 120, w: 790, h: 345 },
    frameLabels: [
      { x: 258, y: 146, lines: ["planner · no LLM calls"], mono: true, of: ["frame"] },
      { x: 792, y: 146, lines: ["~4 ms per question"], mono: true, lane: true, anchor: "end", of: ["frame"] },
    ],
    boxes: [
      { id: "q", x: 40, y: 30, w: 200, h: 50, look: "tint" },
      { id: "cls", x: 40, y: 170, w: 200, h: 68, look: "strip", detail: ["~3 ms · 89% routed"] },
      { id: "enum", x: 330, y: 170, w: 190, h: 68, look: "strip", detail: ["13 candidate plans"] },
      { id: "order", x: 610, y: 170, w: 180, h: 68, look: "strip", title: ["Order rule"], detail: ["by selectivity f/N"] },
      { id: "probes", x: 40, y: 320, w: 200, h: 68, look: "strip", detail: ["COUNTs · trial search"] },
      { id: "cost", x: 330, y: 320, w: 190, h: 68, look: "key", detail: ["latency + α × tokens"] },
      { id: "exec", x: 610, y: 320, w: 180, h: 68, look: "strip", title: ["Executor"], detail: ["+ evidence check"] },
      { ...src[0], y: 515, h: 92, look: "shard", node: "sources", title: ["ICD graph"], detail: ["code hierarchy", "in memory"] },
      { ...src[1], y: 515, h: 92, look: "shard", node: "sources", title: ["DuckDB"], detail: ["SQL store", "labs, admissions"] },
      { ...src[2], y: 515, h: 92, look: "shard", node: "sources", title: ["Note index"], detail: ["FAISS · TF-IDF + BGE", "synthetic notes"] },
      { id: "push", x: 345, y: 660, w: 160, h: 56, look: "plain", title: ["SQL aggregate", "pushdown"] },
      { id: "llama", x: 850, y: 330, w: 180, h: 96, look: "strip", detail: ["Llama-3.1-8B", "8,192-token budget"] },
      { id: "workload", x: 850, y: 520, w: 180, h: 56, look: "dashed", title: ["Workload", "generator"] },
      { id: "runner", x: 850, y: 630, w: 180, h: 56, look: "dashed", title: ["Experiment", "runner"] },
    ],
    wires: [
      { id: "q-cls", d: "M 140 80 V 170", kind: "ink" },
      { id: "cls-enum", d: "M 240 204 H 330", kind: "ink" },
      { id: "enum-order", d: "M 520 204 H 610", kind: "ink" },
      { id: "enum-cost", d: "M 425 238 V 320", kind: "ink" },
      { id: "probes-cost", d: "M 240 354 H 330", kind: "ink" },
      { id: "cost-exec", d: "M 520 354 H 610", kind: "lane" },
      { id: "exec-loop", d: "M 760 388 V 410 H 800 V 372 H 790", kind: "lane" },
      { id: "exec-llama", d: "M 790 340 H 850", kind: "ink" },
      ...src.map((s) => ({ id: `exec-${s.id}`, d: `M 640 388 V 480 H ${s.x + s.w / 2} V 515`, kind: "ink" as const })),
      { id: "icd-duckdb", d: "M 240 561 H 330", kind: "ink" },
      { id: "duckdb-notes", d: "M 520 561 H 610", kind: "ink" },
      { id: "duckdb-push", d: "M 425 607 V 660", kind: "ink" },
      { id: "workload-runner", d: "M 940 576 V 630", kind: "ink" },
    ],
    labels: [
      { x: 152, y: 112, lines: ["4 question classes"], of: ["q-cls"] },
      { x: 285, y: 228, lines: ["required", "sources"], anchor: "middle", of: ["cls-enum"] },
      { x: 565, y: 228, lines: ["prunes the", "wrong order"], anchor: "middle", of: ["enum-order"] },
      { x: 437, y: 284, lines: ["candidate plans"], of: ["enum-cost"] },
      { x: 285, y: 378, lines: ["row counts,", "sizes, similarity"], anchor: "middle", of: ["probes-cost"] },
      { x: 565, y: 331, lines: ["cheapest", "plan"], anchor: "middle", lane: true, of: ["cost-exec"] },
      { x: 652, y: 432, lines: ["weak evidence:", "wider plan"], lane: true, of: ["exec-loop"] },
      { x: 850, y: 296, lines: ["sorted, budgeted", "evidence"], of: ["exec-llama"] },
      { x: 628, y: 432, lines: ["runs the", "plan"], anchor: "end", of: ["exec-icd", "exec-duckdb", "exec-notes"] },
      { x: 285, y: 588, lines: ["category", "to codes"], anchor: "middle", of: ["icd-duckdb"] },
      { x: 565, y: 588, lines: ["admission", "IDs"], anchor: "middle", of: ["duckdb-notes"] },
      { x: 437, y: 638, lines: ["latest, max"], of: ["duckdb-push"] },
      { x: 952, y: 600, lines: ["1,080", "questions"], of: ["workload-runner"] },
      { x: 850, y: 506, lines: ["offline evaluation"], mono: true, of: ["workload", "runner"] },
      { x: 850, y: 712, lines: ["→ metrics and figures", "→ Slurm on Sol A100s", "→ frozen results tag"], of: ["runner"] },
    ],
  };
})();

const mobile: Layout = (() => {
  const src = [
    { id: "icd", x: 22 },
    { id: "duckdb", x: 131 },
    { id: "notes", x: 240 },
  ];
  return {
    label: 13,
    w: 350,
    h: 1400,
    top: 12,
    frame: { x: 2, y: 90, w: 346, h: 690 },
    frameLabels: [
      { x: 14, y: 114, lines: ["planner · no LLM calls"], mono: true, of: ["frame"] },
      { x: 338, y: 114, lines: ["~4 ms"], mono: true, lane: true, anchor: "end", of: ["frame"] },
    ],
    boxes: [
      { id: "q", x: 16, y: 20, w: 200, h: 46, look: "tint" },
      { id: "cls", x: 16, y: 130, w: 200, h: 62, look: "strip", detail: ["~3 ms · 89% routed"] },
      { id: "enum", x: 16, y: 236, w: 200, h: 62, look: "strip", detail: ["13 candidate plans"] },
      { id: "order", x: 16, y: 342, w: 200, h: 62, look: "strip", title: ["Order rule"], detail: ["by selectivity f/N"] },
      { id: "probes", x: 16, y: 448, w: 200, h: 62, look: "strip", detail: ["COUNTs · trial search"] },
      { id: "cost", x: 16, y: 554, w: 200, h: 62, look: "key", detail: ["latency + α × tokens"] },
      { id: "exec", x: 16, y: 660, w: 200, h: 62, look: "strip", title: ["Executor"], detail: ["+ evidence check"] },
      { ...src[0], y: 820, w: 100, h: 70, look: "shard", node: "sources", title: ["ICD graph"], detail: ["hierarchy"] },
      { ...src[1], y: 820, w: 100, h: 70, look: "shard", node: "sources", title: ["DuckDB"], detail: ["SQL store"] },
      { ...src[2], y: 820, w: 100, h: 70, look: "shard", node: "sources", title: ["Notes"], detail: ["FAISS"] },
      { id: "push", x: 106, y: 930, w: 150, h: 54, look: "plain", title: ["SQL aggregate", "pushdown"] },
      { id: "llama", x: 16, y: 1030, w: 200, h: 96, look: "strip", detail: ["Llama-3.1-8B", "8,192-token budget"] },
      { id: "workload", x: 16, y: 1180, w: 200, h: 50, look: "dashed" },
      { id: "runner", x: 16, y: 1270, w: 200, h: 50, look: "dashed", title: ["Experiment runner"] },
    ],
    wires: [
      { id: "q-cls", d: "M 200 66 V 130", kind: "ink" },
      { id: "cls-enum", d: "M 116 192 V 236", kind: "ink" },
      { id: "enum-order", d: "M 116 298 V 342", kind: "ink" },
      { id: "enum-cost", d: "M 216 267 H 262 V 585 H 216", kind: "ink" },
      { id: "probes-cost", d: "M 116 510 V 554", kind: "ink" },
      { id: "cost-exec", d: "M 116 616 V 660", kind: "lane" },
      { id: "exec-loop", d: "M 186 722 V 742 H 236 V 691 H 216", kind: "lane" },
      ...src.map((s) => ({ id: `exec-${s.id}`, d: `M 100 722 V 800 H ${s.x + 50} V 820`, kind: "ink" as const })),
      { id: "duckdb-push", d: "M 181 890 V 930", kind: "ink" },
      { id: "exec-llama", d: "M 16 700 H 8 V 1060 H 16", kind: "ink" },
      { id: "workload-runner", d: "M 116 1230 V 1270", kind: "ink" },
    ],
    labels: [
      { x: 128, y: 219, lines: ["required sources"], of: ["cls-enum"] },
      { x: 128, y: 317, lines: ["prunes the", "wrong order"], of: ["enum-order"] },
      { x: 270, y: 420, lines: ["candidate", "plans"], of: ["enum-cost"] },
      { x: 128, y: 528, lines: ["row counts,", "sizes"], of: ["probes-cost"] },
      { x: 128, y: 643, lines: ["cheapest plan"], lane: true, of: ["cost-exec"] },
      { x: 246, y: 700, lines: ["weak", "evidence:", "wider plan"], lane: true, of: ["exec-loop"] },
      { x: 108, y: 768, lines: ["runs the plan"], of: ["exec-icd", "exec-duckdb", "exec-notes"] },
      { x: 193, y: 915, lines: ["latest, max"], of: ["duckdb-push"] },
      { x: 228, y: 1060, lines: ["sorted,", "budgeted", "evidence"], of: ["exec-llama"] },
      { x: 16, y: 1166, lines: ["offline evaluation"], mono: true, of: ["workload", "runner"] },
      { x: 128, y: 1255, lines: ["1,080 questions"], of: ["workload-runner"] },
      { x: 16, y: 1350, lines: ["→ metrics and figures", "→ Slurm on Sol A100s", "→ frozen results tag"], of: ["runner"] },
    ],
  };
})();

const SOURCES = ["icd", "duckdb", "notes"];
const SOURCE_WIRES = SOURCES.map((s) => `exec-${s}`);
const sourceLights = ["exec", ...SOURCES, ...SOURCE_WIRES, "icd-duckdb", "duckdb-notes", "push", "duckdb-push"];

const lights: Record<string, string[]> = {
  q: ["q", "cls", "q-cls", "frame"],
  cls: ["cls", "q", "enum", "q-cls", "cls-enum", "frame"],
  enum: ["enum", "cls", "order", "cost", "cls-enum", "enum-order", "enum-cost", "frame"],
  order: ["order", "enum", "enum-order", "frame"],
  probes: ["probes", "cost", "probes-cost", "frame"],
  cost: ["cost", "enum", "probes", "exec", "enum-cost", "probes-cost", "cost-exec", "frame"],
  exec: ["exec", "cost", "llama", ...SOURCES, "cost-exec", "exec-loop", "exec-llama", ...SOURCE_WIRES, "frame"],
  ...Object.fromEntries(SOURCES.map((s) => [s, sourceLights])),
  push: ["push", "duckdb", "duckdb-push"],
  llama: ["llama", "exec", "exec-llama"],
  workload: ["workload", "runner", "workload-runner"],
  runner: ["runner", "workload", "workload-runner"],
};

export const clinicalrag: HandSpec = {
  desktop,
  mobile,
  lights,
  ariaLabel:
    "Architecture diagram. A clinical question goes to a planner that never calls an LLM. A source classifier picks the required sources, a plan enumerator builds candidate plans and an order rule prunes the wrong filter order. Cardinality probes feed a cost model, which sends the cheapest plan to an executor with an evidence check that falls back to a wider plan. The executor runs the plan against an ICD graph, a DuckDB SQL store with aggregate pushdown and a FAISS note index, then sends sorted, budgeted evidence to a local Llama answerer. Outside the planner, a workload generator feeds an experiment runner on Slurm. Hover or tap a component to see why it is there.",
};
