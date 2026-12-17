import type { HandSpec, Layout } from "../HandDiagram";

/**
 * Market Simulator: the ITCH parser feeds the C++ matching engine, backed by memory pools and
 * an order lookup map and checked by the book validator. A fuzzer compares it with a slow
 * reference book. pybind11 hands the book to the Python backtester, which runs the market maker
 * and the pairs strategy (on DuckDB minute bars), sends their orders back to the engine and
 * writes the risk report.
 */

const desktop: Layout = {
  label: 14,
  w: 1044,
  h: 560,
  top: 18,
  frame: { x: 10, y: 20, w: 520, h: 330 },
  frameLabels: [{ x: 514, y: 344, lines: ["C++ · one core"], mono: true, anchor: "end", of: ["frame"] }],
  boxes: [
    { id: "itch", x: 30, y: 56, w: 200, h: 86, look: "strip", title: ["ITCH parser"], detail: ["TotalView-ITCH 5.0", "6-byte timestamps"] },
    { id: "engine", x: 280, y: 56, w: 230, h: 86, look: "key", title: ["Matching engine"], detail: ["price-time priority", "limit · market · cancel"] },
    { id: "pools", x: 30, y: 190, w: 200, h: 70, look: "strip", title: ["Memory pools"], detail: ["no heap on hot path"] },
    { id: "lookup", x: 300, y: 190, w: 210, h: 70, look: "strip", title: ["Order lookup"], detail: ["open-addressing map"] },
    { id: "validator", x: 300, y: 280, w: 210, h: 50, look: "plain", title: ["Book validator"] },
    { id: "fuzzer", node: "ref", x: 30, y: 390, w: 200, h: 64, look: "dashed", title: ["Fuzzer", "50M random orders"] },
    { id: "ref", x: 280, y: 390, w: 230, h: 70, look: "strip", title: ["Reference book"], detail: ["slow, simple, Python"] },
    { id: "bind", x: 580, y: 56, w: 200, h: 86, look: "strip", title: ["pybind11"], detail: ["book + event loop", "into Python"] },
    { id: "bars", x: 830, y: 56, w: 200, h: 86, look: "strip", title: ["Bar store"], detail: ["DuckDB", "minute bars"] },
    { id: "bt", x: 580, y: 190, w: 200, h: 86, look: "key", title: ["Backtester"], detail: ["event-driven", "fees + slippage"] },
    { id: "mm", x: 580, y: 330, w: 200, h: 70, look: "strip", title: ["Market maker"], detail: ["inventory limits"] },
    { id: "pairs", x: 830, y: 330, w: 200, h: 86, look: "strip", title: ["Pairs strategy"], detail: ["cointegration", "walk-forward refits"] },
    { id: "risk", x: 580, y: 460, w: 200, h: 70, look: "strip", title: ["Risk report"], detail: ["Sharpe · drawdown · VaR"] },
  ],
  wires: [
    { id: "file-itch", d: "M 130 36 V 56", kind: "lane" },
    { id: "itch-engine", d: "M 230 99 H 280", kind: "lane" },
    { id: "pools-engine", d: "M 230 225 H 260 V 125 H 280", kind: "ink" },
    { id: "lookup-engine", d: "M 405 190 V 142", kind: "ink" },
    { id: "engine-validator", d: "M 490 142 V 165 H 520 V 305 H 510", kind: "ink" },
    { id: "fuzzer-engine", d: "M 130 390 V 350", kind: "dashed" },
    { id: "fuzzer-ref", d: "M 230 422 H 280", kind: "dashed" },
    { id: "engine-bind", d: "M 510 80 H 580", kind: "lane" },
    { id: "engine-bars", d: "M 510 66 H 545 V 34 H 930 V 56", kind: "ink" },
    { id: "bind-bt", d: "M 680 142 V 190", kind: "lane" },
    { id: "bt-mm", d: "M 680 276 V 330", kind: "lane" },
    { id: "bt-pairs", d: "M 780 250 H 860 V 330", kind: "lane" },
    { id: "bars-pairs", d: "M 930 142 V 330", kind: "ink" },
    { id: "bt-risk", d: "M 600 276 V 300 H 560 V 495 H 580", kind: "lane" },
    { id: "orders-engine", d: "M 580 380 H 545 V 128 H 510", kind: "dashed" },
  ],
  labels: [
    { x: 142, y: 48, lines: ["ITCH file"], lane: true, of: ["file-itch"] },
    { x: 142, y: 374, lines: ["compare every result"], of: ["fuzzer-engine", "fuzzer-ref"] },
    { x: 942, y: 28, lines: ["replay"], of: ["engine-bars"] },
    { x: 692, y: 172, lines: ["events in"], lane: true, of: ["bind-bt"] },
    { x: 940, y: 240, lines: ["minute bars"], of: ["bars-pairs"] },
    { x: 600, y: 420, lines: ["orders back to the engine"], of: ["orders-engine"] },
  ],
};

const mobile: Layout = {
  label: 13,
  w: 350,
  h: 812,
  top: 2,
  frame: { x: 2, y: 8, w: 346, h: 360 },
  frameLabels: [{ x: 340, y: 362, lines: ["C++"], mono: true, anchor: "end", of: ["frame"] }],
  boxes: [
    { id: "itch", x: 14, y: 24, w: 156, h: 56, look: "plain", title: ["ITCH parser"] },
    { id: "engine", x: 14, y: 104, w: 326, h: 68, look: "key", title: ["Matching engine"], detail: ["price-time priority"] },
    { id: "pools", x: 14, y: 200, w: 156, h: 56, look: "plain", title: ["Memory pools"] },
    { id: "lookup", x: 184, y: 200, w: 156, h: 56, look: "plain", title: ["Order lookup"] },
    { id: "validator", x: 14, y: 284, w: 316, h: 56, look: "plain", title: ["Book validator"] },
    { id: "fuzzer", node: "ref", x: 14, y: 392, w: 156, h: 56, look: "dashed", title: ["Fuzzer"] },
    { id: "ref", x: 184, y: 392, w: 156, h: 56, look: "plain", title: ["Reference book"] },
    { id: "bind", x: 14, y: 478, w: 326, h: 56, look: "plain", title: ["pybind11"] },
    { id: "bt", x: 14, y: 560, w: 326, h: 68, look: "key", title: ["Backtester"], detail: ["fees + slippage"] },
    { id: "mm", x: 14, y: 656, w: 156, h: 56, look: "plain", title: ["Market maker"] },
    { id: "pairs", x: 184, y: 656, w: 156, h: 56, look: "plain", title: ["Pairs"] },
    { id: "risk", x: 14, y: 740, w: 156, h: 56, look: "plain", title: ["Risk report"] },
    { id: "bars", x: 184, y: 740, w: 156, h: 56, look: "plain", title: ["DuckDB bars"] },
  ],
  wires: [
    { id: "itch-engine", d: "M 92 80 V 104", kind: "lane" },
    { id: "pools-engine", d: "M 92 200 V 172", kind: "ink" },
    { id: "lookup-engine", d: "M 262 200 V 172", kind: "ink" },
    { id: "engine-validator", d: "M 340 150 H 345 V 312 H 330", kind: "ink" },
    { id: "fuzzer-engine", d: "M 92 392 V 368", kind: "dashed" },
    { id: "fuzzer-ref", d: "M 170 420 H 184", kind: "dashed" },
    { id: "engine-bind", d: "M 14 138 H 7 V 506 H 14", kind: "lane" },
    { id: "bind-bt", d: "M 176 534 V 560", kind: "lane" },
    { id: "bt-mm", d: "M 92 628 V 656", kind: "lane" },
    { id: "bt-pairs", d: "M 262 628 V 656", kind: "lane" },
    { id: "bars-pairs", d: "M 262 740 V 712", kind: "ink" },
    { id: "bt-risk", d: "M 14 600 H 7 V 768 H 14", kind: "lane" },
  ],
  labels: [],
};

const lights: Record<string, string[]> = {
  itch: ["itch", "engine", "file-itch", "itch-engine"],
  engine: ["engine", "itch", "pools", "lookup", "validator", "bind", "bars", "itch-engine", "pools-engine", "lookup-engine", "engine-validator", "engine-bind", "engine-bars", "orders-engine"],
  pools: ["pools", "engine", "pools-engine"],
  lookup: ["lookup", "engine", "lookup-engine"],
  validator: ["validator", "engine", "engine-validator"],
  ref: ["ref", "fuzzer", "fuzzer-ref", "fuzzer-engine", "frame"],
  fuzzer: ["fuzzer", "ref", "fuzzer-ref", "fuzzer-engine", "frame"],
  bind: ["bind", "engine", "bt", "engine-bind", "bind-bt"],
  bt: ["bt", "bind", "mm", "pairs", "risk", "bind-bt", "bt-mm", "bt-pairs", "bt-risk"],
  bars: ["bars", "engine", "pairs", "engine-bars", "bars-pairs"],
  mm: ["mm", "bt", "engine", "bt-mm", "orders-engine"],
  pairs: ["pairs", "bt", "bars", "bt-pairs", "bars-pairs"],
  risk: ["risk", "bt", "bt-risk"],
};

export const market: HandSpec = {
  desktop,
  mobile,
  lights,
  ariaLabel:
    "Architecture diagram. An ITCH parser decodes NASDAQ TotalView-ITCH 5.0 files and replays them into a C++ matching engine with price-time priority, backed by preallocated memory pools and an open-addressing order lookup, and checked by a book validator. A fuzzer sends 50 million random orders to both the engine and a slow Python reference book and compares every result. pybind11 exposes the book and an event loop to an event-driven Python backtester with fee and slippage models, which runs a market maker and a pairs strategy built on DuckDB minute bars from the replay, sends their orders back into the engine, and writes a risk report. Hover or tap a component to see why it is there.",
};
