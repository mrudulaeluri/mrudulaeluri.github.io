import type { HandSpec, Layout } from "../HandDiagram";

/**
 * SeatSafe: load generators feed three routers inside the cluster; routers send single-shard
 * orders straight to every shard leader and orders that span shards to a replicated
 * coordinator beside that path; Prometheus and the chaos tool act on the whole cluster
 * from outside it.
 */

const desktop: Layout = (() => {
  const shardX = [221, 417, 613];
  const shardC = shardX.map((x) => x + 84);
  return {
    label: 14,
    w: 1044,
    h: 600,
    top: 18,
    frame: { x: 190, y: 160, w: 622, h: 433 },
    frameLabels: [
      { x: 208, y: 184, lines: ["cluster · 19 AWS instances"], mono: true, of: ["frame"] },
      { x: 796, y: 184, lines: ["zones a · b · c"], mono: true, lane: true, anchor: "end", of: ["frame"] },
    ],
    boxes: [
      { id: "load", x: 380, y: 30, w: 240, h: 50, look: "tint" },
      { id: "router", x: 341, y: 197, w: 280, h: 68, look: "strip", detail: ["3, one per zone"] },
      { id: "coord", x: 630, y: 301, w: 160, h: 70, look: "key", detail: ["Raft group of 3"] },
      ...shardX.map((x, i) => ({
        id: `shard${i + 1}`,
        x,
        y: 475,
        w: 168,
        h: 96,
        look: "shard" as const,
        detail: ["Raft group of 3", "own Pebble each"],
      })),
      { id: "obs", x: 0, y: 269, w: 150, h: 62, look: "dashed", title: ["Prometheus", "+ Grafana"] },
      { id: "chaos", x: 852, y: 199, w: 186, h: 54, look: "dashed" },
      { id: "audit", x: 852, y: 291, w: 186, h: 50, look: "plain" },
      { id: "porcupine", x: 852, y: 379, w: 186, h: 66, look: "plain", title: ["Porcupine", "linearizability check"] },
    ],
    wires: [
      { id: "load-router", d: "M 500 80 V 197", kind: "ink" },
      ...shardC.map((c, i) => ({ id: `router-shard${i + 1}`, d: `M 481 265 V 413 H ${c - 20} V 475`, kind: "ink" as const })),
      { id: "router-coord", d: "M 621 217 H 710 V 301", kind: "lane" },
      ...shardC.map((c, i) => ({ id: `coord-shard${i + 1}`, d: `M 710 371 V 443 H ${c + 20} V 475`, kind: "lane" as const })),
      { id: "obs-frame", d: "M 150 300 H 190", kind: "dashed" },
      { id: "chaos-frame", d: "M 852 226 H 812", kind: "dashed" },
      { id: "chaos-audit", d: "M 945 253 V 291", kind: "ink" },
      { id: "audit-porcupine", d: "M 945 341 V 379", kind: "ink" },
    ],
    labels: [
      { x: 514, y: 128, lines: ["gRPC bookings and browses"], of: ["load-router"] },
      { x: 629, y: 207, lines: ["orders spanning shards"], lane: true, of: ["router-coord"] },
      { x: 474, y: 348, lines: ["single-shard", "orders"], anchor: "end", of: ["router-shard1", "router-shard2", "router-shard3"] },
      { x: 723, y: 392, lines: ["Prepare,", "then Commit", "or Abort"], lane: true, of: ["coord-shard1", "coord-shard2", "coord-shard3"] },
      { x: 0, y: 358, lines: ["scrapes every node"], of: ["obs-frame"] },
      { x: 852, y: 188, lines: ["faults on any node"], of: ["chaos-frame"] },
    ],
  };
})();

const mobile: Layout = (() => {
  const shardX = [10, 123, 236];
  const shardC = shardX.map((x) => x + 52);
  return {
    label: 13,
    w: 350,
    h: 893,
    top: 12,
    frame: { x: 2, y: 118, w: 346, h: 457 },
    frameLabels: [
      { x: 14, y: 142, lines: ["cluster · 19 AWS instances"], mono: true, of: ["frame"] },
      { x: 338, y: 142, lines: ["zones a · b · c"], mono: true, lane: true, anchor: "end", of: ["frame"] },
    ],
    boxes: [
      { id: "load", x: 90, y: 22, w: 170, h: 48, look: "tint" },
      { id: "router", x: 60, y: 160, w: 232, h: 66, look: "strip", detail: ["3, one per zone"] },
      { id: "coord", x: 180, y: 290, w: 152, h: 68, look: "key", detail: ["Raft group of 3"] },
      ...shardX.map((x, i) => ({
        id: `shard${i + 1}`,
        x,
        y: 461,
        w: 104,
        h: 92,
        look: "shard" as const,
        detail: ["3 replicas", "own Pebble"],
      })),
      { id: "obs", x: 2, y: 633, w: 160, h: 60, look: "dashed", title: ["Prometheus", "+ Grafana"] },
      { id: "chaos", x: 190, y: 633, w: 158, h: 52, look: "dashed" },
      { id: "audit", x: 190, y: 723, w: 158, h: 46, look: "plain" },
      { id: "porcupine", x: 190, y: 803, w: 158, h: 82, look: "plain", title: ["Porcupine", "linearizability", "check"] },
    ],
    wires: [
      { id: "load-router", d: "M 175 70 V 160", kind: "ink" },
      ...shardC.map((c, i) => ({ id: `router-shard${i + 1}`, d: `M 110 226 V 413 H ${c - 15} V 461`, kind: "ink" as const })),
      { id: "router-coord", d: "M 252 226 V 290", kind: "lane" },
      ...shardC.map((c, i) => ({ id: `coord-shard${i + 1}`, d: `M 256 358 V 442 H ${c + 15} V 461`, kind: "lane" as const })),
      { id: "obs-frame", d: "M 80 633 V 575", kind: "dashed" },
      { id: "chaos-frame", d: "M 270 633 V 575", kind: "dashed" },
      { id: "chaos-audit", d: "M 270 685 V 723", kind: "ink" },
      { id: "audit-porcupine", d: "M 270 769 V 803", kind: "ink" },
    ],
    labels: [
      { x: 186, y: 90, lines: ["gRPC bookings", "and browses"], of: ["load-router"] },
      { x: 242, y: 252, lines: ["orders", "spanning shards"], anchor: "end", lane: true, of: ["router-coord"] },
      { x: 236, y: 386, lines: ["single-shard orders"], anchor: "end", of: ["router-shard1", "router-shard2", "router-shard3"] },
      { x: 264, y: 378, lines: ["Prepare,", "then Commit", "or Abort"], lane: true, of: ["coord-shard1", "coord-shard2", "coord-shard3"] },
      { x: 90, y: 599, lines: ["scrapes every node"], of: ["obs-frame"] },
      { x: 262, y: 621, lines: ["faults on any node"], anchor: "end", of: ["chaos-frame"] },
    ],
  };
})();

const SHARDS = ["shard1", "shard2", "shard3"];
const ALL_SHARD_WIRES = SHARDS.flatMap((s) => [`router-${s}`, `coord-${s}`]);

const lights: Record<string, string[]> = {
  load: ["load", "router", "load-router"],
  router: ["router", "load", "coord", ...SHARDS, "load-router", "router-coord", ...ALL_SHARD_WIRES],
  coord: ["coord", "router", ...SHARDS, "router-coord", ...SHARDS.map((s) => `coord-${s}`)],
  ...Object.fromEntries(SHARDS.map((s) => [s, [s, "router", "coord", `router-${s}`, `coord-${s}`]])),
  obs: ["obs", "obs-frame", "frame"],
  chaos: ["chaos", "chaos-frame", "frame", "audit", "porcupine", "chaos-audit", "audit-porcupine"],
  audit: ["audit", "chaos", "porcupine", "chaos-audit", "audit-porcupine"],
  porcupine: ["porcupine", "audit", "chaos", "chaos-audit", "audit-porcupine"],
};

export const seatsafe: HandSpec = {
  desktop,
  mobile,
  lights,
  ariaLabel:
    "Architecture diagram. Load generators send gRPC bookings and browses to three routers inside the cluster. Routers send single-shard orders to the leaders of three shards and orders that span shards to a two-phase commit coordinator, which sends Prepare, then Commit or Abort, to the shards. Prometheus scrapes every node. The chaos tool injects faults on any node, followed by an audit and a Porcupine linearizability check. Hover or tap a component to see why it is there.",
};
