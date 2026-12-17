import type { SimId } from "@/data/types";
import type { SimFactory } from "./types";
import { seatsafe } from "./seatsafe";
import { clinicalrag } from "./clinicalrag";
import { hashchain } from "./hashchain";
import { hiddendeaths } from "./hiddendeaths";
import { agentbus } from "./agentbus";
import { accessmatrix } from "./accessmatrix";
import { copilot } from "./copilot";
import { chaosrun } from "./chaosrun";
import { crashrecover } from "./crashrecover";
import { pipelinerun } from "./pipelinerun";
import { logstream } from "./logstream";
import { batching } from "./batching";
import { cache } from "./cache";
import { candles } from "./candles";
import { abtest } from "./abtest";
import { btree } from "./btree";
import { orderbook } from "./orderbook";

export const sims: Record<SimId, SimFactory> = {
  seatsafe,
  clinicalrag,
  hashchain,
  hiddendeaths,
  agentbus,
  accessmatrix,
  copilot,
  chaosrun,
  crashrecover,
  pipelinerun,
  logstream,
  batching,
  cache,
  candles,
  abtest,
  btree,
  orderbook,
};

export const simTitles: Record<SimId, string> = {
  seatsafe: "Simulation: a seat grid filling up. Requests for an already booked seat flash red and are rejected.",
  clinicalrag:
    "Simulation: the same question, two ways. Query-all floods the model with text. The planner sends only the evidence it needs.",
  hashchain: "Simulation: every decision is chained to the one before it. Change any entry, and the verifier points to it.",
  hiddendeaths:
    "Simulation: same reports, three ways to find deaths filed under the wrong category. Keywords trip on dead batteries. The classifier is rarely wrong when it flags.",
  agentbus:
    "Simulation: every message goes through the bus, which checks consent, signature and permissions first. Remove a friend, and their agent's next message is blocked.",
  accessmatrix:
    "Simulation: every route is declared in an access matrix and tested as every role. A caregiver can see a patient's data only through an active, consented link.",
  pipelinerun:
    "Simulation: bad rows are caught and held back, late records land on the right day, and the same models run on four warehouses.",
  crashrecover:
    "Simulation: kill the engine anywhere. Recovery replays the log, keeps every committed write and drops every uncommitted one.",
  chaosrun:
    "Simulation: kill a service under load. Every order still completes or is fully undone, and the log system explains what happened.",
  copilot:
    "Simulation: permissions are applied before the model sees anything. The intern's model call never contains the restricted text.",
  logstream: "Simulation: a scrolling log stream with anomalies highlighted and a root-cause tag appearing.",
  batching:
    "Simulation: batching keeps the GPU busy, and the KV cache means each new token costs one step, not the whole prompt again.",
  cache: "Simulation: requests hitting a cache, with a live p99 latency sparkline.",
  candles: "Simulation: market ticks flowing into candlesticks that build in real time.",
  abtest: "Simulation: two distributions separating as samples accumulate, with a confidence band.",
  btree: "Simulation: B+ tree nodes splitting as keys insert.",
  orderbook:
    "Simulation: real NASDAQ messages rebuild the book one order at a time. Every match is timed in nanoseconds.",
};
