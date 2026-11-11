import type { SimId } from "@/data/types";
import type { SimFactory } from "./types";
import { seatsafe } from "./seatsafe";
import { hashchain } from "./hashchain";
import { logstream } from "./logstream";
import { batching } from "./batching";
import { cache } from "./cache";
import { candles } from "./candles";
import { abtest } from "./abtest";
import { btree } from "./btree";
import { orderbook } from "./orderbook";

export const sims: Record<SimId, SimFactory> = {
  seatsafe,
  hashchain,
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
  hashchain: "Simulation: blocks linking into a hash chain. One record is edited and every later link breaks.",
  logstream: "Simulation: a scrolling log stream with anomalies highlighted and a root-cause tag appearing.",
  batching: "Simulation: requests grouped into batches with tokens streaming out per request.",
  cache: "Simulation: requests hitting a cache, with a live p99 latency sparkline.",
  candles: "Simulation: market ticks flowing into candlesticks that build in real time.",
  abtest: "Simulation: two distributions separating as samples accumulate, with a confidence band.",
  btree: "Simulation: B+ tree nodes splitting as keys insert.",
  orderbook: "Simulation: bid and ask depth bars ticking, with matched orders flashing.",
};
