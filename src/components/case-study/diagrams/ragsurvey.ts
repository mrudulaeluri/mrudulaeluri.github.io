import type { Box, HandSpec, Layout, Wire } from "../HandDiagram";

/**
 * RAG Systems Survey: the taxonomy as a tree. The root splits into four branches by where in
 * the RAG pipeline a system removes work, and each branch is colored by the resource it trades:
 * memory and storage, compute, accuracy, or deployment cost. Leaves list the systems.
 */

interface Leaf {
  id: string;
  title: string;
  detail: string[];
}

interface Branch {
  id: string;
  title: string;
  detail: string;
  tone: string;
  leaves: Leaf[];
}

const BRANCHES: Branch[] = [
  {
    id: "b1",
    title: "1 Retrieval substrate",
    detail: "trades memory, storage",
    tone: "var(--lane-dataeng)",
    leaves: [
      { id: "l11", title: "1.1 Placement", detail: ["DiskANN, SPANN"] },
      { id: "l12", title: "1.2 Maintenance", detail: ["SPFresh"] },
      { id: "l13", title: "1.3 Beyond top-k", detail: ["AnalyticDB-V, Milvus,", "VBASE"] },
    ],
  },
  {
    id: "b2",
    title: "2 Computation reuse",
    detail: "trades memory for compute",
    tone: "var(--lane-cloud)",
    leaves: [
      { id: "l21", title: "2.1 Fixed position", detail: ["RAGCache"] },
      { id: "l22", title: "2.2 Any position", detail: ["CacheBlend"] },
    ],
  },
  {
    id: "b3",
    title: "3 Inter-stage overlap",
    detail: "trades accuracy, waste",
    tone: "var(--lane-datasci)",
    leaves: [
      { id: "l31", title: "3.1 Tolerate", detail: ["PipeRAG"] },
      { id: "l32", title: "3.2 Correct", detail: ["TeleRAG"] },
      { id: "l33", title: "3.3 Verify", detail: ["RaLMSpec"] },
    ],
  },
  {
    id: "b4",
    title: "4 Hardware",
    detail: "trades deployment cost",
    tone: "var(--lane-systems)",
    leaves: [
      { id: "l41", title: "4.1 Heterogeneity", detail: ["Chameleon"] },
      { id: "l42", title: "4.2 Scale apart", detail: ["disaggregated memory,", "cache-aware multi-GPU"] },
    ],
  },
];

const leafH = (l: Leaf) => (l.detail.length > 1 ? 86 : 68);
const NONE = { x: 0, y: 0, w: 0, h: 0 };

const desktop: Layout = (() => {
  const boxes: Box[] = [{ id: "root", x: 412, y: 26, w: 220, h: 56, look: "plain", title: ["RAG serving pipeline"] }];
  const wires: Wire[] = [];
  let bottom = 0;
  BRANCHES.forEach((b, i) => {
    const x = 20 + i * 258;
    const cx = x + 115;
    boxes.push({ id: b.id, x, y: 130, w: 230, h: 68, look: "key", tone: b.tone, title: [b.title], detail: [b.detail] });
    wires.push({ id: `root-${b.id}`, d: `M 522 82 V 104 H ${cx} V 130`, kind: "ink" });
    let y = 232;
    for (const l of b.leaves) {
      const h = leafH(l);
      boxes.push({ id: l.id, x: x + 30, y, w: 200, h, look: "strip", title: [l.title], detail: l.detail });
      wires.push({ id: `${b.id}-${l.id}`, d: `M ${x + 14} 198 V ${y + h / 2} H ${x + 30}`, kind: "ink", tone: b.tone });
      y += h + 22;
    }
    bottom = Math.max(bottom, y);
  });
  return { label: 14, w: 1044, h: bottom + 6, top: 18, frame: NONE, frameLabels: [], boxes, wires, labels: [] };
})();

const mobile: Layout = (() => {
  const boxes: Box[] = [{ id: "root", x: 10, y: 10, w: 330, h: 50, look: "plain", title: ["RAG serving pipeline"] }];
  const wires: Wire[] = [];
  let y = 84;
  for (const b of BRANCHES) {
    boxes.push({ id: b.id, x: 10, y, w: 330, h: 68, look: "key", tone: b.tone, title: [b.title], detail: [b.detail] });
    wires.push({ id: `root-${b.id}`, d: `M 10 35 H 4 V ${y + 34} H 10`, kind: "ink" });
    const top = y + 68;
    y = top + 18;
    for (const l of b.leaves) {
      const h = leafH(l);
      boxes.push({ id: l.id, x: 44, y, w: 296, h, look: "strip", title: [l.title], detail: l.detail });
      wires.push({ id: `${b.id}-${l.id}`, d: `M 24 ${top} V ${y + h / 2} H 44`, kind: "ink", tone: b.tone });
      y += h + 14;
    }
    y += 22;
  }
  return { label: 13, w: 350, h: y, top: 4, frame: NONE, frameLabels: [], boxes, wires, labels: [] };
})();

const lights: Record<string, string[]> = {
  root: ["root", ...BRANCHES.flatMap((b) => [b.id, `root-${b.id}`])],
  ...Object.fromEntries(
    BRANCHES.map((b) => [b.id, [b.id, "root", `root-${b.id}`, ...b.leaves.flatMap((l) => [l.id, `${b.id}-${l.id}`])]]),
  ),
  ...Object.fromEntries(BRANCHES.flatMap((b) => b.leaves.map((l) => [l.id, [l.id, b.id, `${b.id}-${l.id}`]]))),
};

export const ragsurvey: HandSpec = {
  desktop,
  mobile,
  lights,
  ariaLabel:
    "Taxonomy diagram. The RAG serving pipeline splits into four branches by where a system removes work. Branch 1, retrieval substrate, trades memory and storage: placement (DiskANN, SPANN), maintenance under change (SPFresh) and queries beyond top-k (AnalyticDB-V, Milvus, VBASE). Branch 2, computation reuse, trades memory for compute: position-constrained reuse (RAGCache) and position-independent reuse (CacheBlend). Branch 3, inter-stage overlap, trades accuracy and wasted work: tolerated staleness (PipeRAG), corrected staleness (TeleRAG) and verified staleness (RaLMSpec). Branch 4, hardware specialization, trades deployment cost: accelerator heterogeneity (Chameleon) and independent scaling. Hover or tap a branch or leaf to see what it covers.",
};
