import type { HandSpec, Layout } from "../HandDiagram";

/**
 * Database Storage Engine with MVCC: a client calls the key-value API, which runs every operation
 * through the transaction manager and its version chains, then the latch-crabbing B+ tree, the
 * buffer pool and the disk manager. Transactions and tree changes are logged to the write-ahead
 * log first; recovery reads that log on startup and rebuilds the pool. Outside the engine, a crash
 * harness kills and verifies it, and a benchmark runner compares it with SQLite and RocksDB.
 */

const desktop: Layout = {
  label: 14,
  w: 1044,
  h: 640,
  top: 18,
  frame: { x: 12, y: 20, w: 800, h: 532 },
  frameLabels: [{ x: 796, y: 38, lines: ["one engine process"], mono: true, anchor: "end", of: ["frame"] }],
  boxes: [
    { id: "api", x: 30, y: 56, w: 220, h: 86, look: "key", title: ["Key-value API"], detail: ["get · put · delete · scan", "begin · commit · abort"] },
    { id: "txn", x: 30, y: 180, w: 220, h: 86, look: "key", title: ["Transactions + MVCC"], detail: ["version chains, snapshots", "write-write conflicts"] },
    { id: "gc", x: 290, y: 188, w: 190, h: 70, look: "strip", title: ["Garbage collector"], detail: ["stops at oldest snapshot"] },
    { id: "btree", x: 30, y: 310, w: 220, h: 86, look: "strip", title: ["B+ tree"], detail: ["splits and merges", "point + range scan"] },
    { id: "latch", x: 290, y: 318, w: 190, h: 70, look: "strip", title: ["Latch crabbing"], detail: ["drop parent once safe"] },
    { id: "bp", x: 30, y: 440, w: 220, h: 86, look: "strip", title: ["Buffer pool"], detail: ["pin counts", "LRU-K eviction"] },
    { id: "disk", x: 290, y: 440, w: 190, h: 86, look: "strip", title: ["Disk manager"], detail: ["fixed-size pages", "checksums"] },
    { id: "recovery", x: 560, y: 180, w: 210, h: 86, look: "strip", title: ["Recovery"], detail: ["analysis → redo → undo", "on every startup"] },
    { id: "wal", x: 560, y: 310, w: 210, h: 86, look: "key", title: ["Write-ahead log"], detail: ["log before page", "checkpoints · group commit"] },
    { id: "datafile", node: "disk", x: 290, y: 580, w: 190, h: 44, look: "plain", title: ["data file"] },
    { id: "logfile", node: "wal", x: 560, y: 580, w: 210, h: 44, look: "plain", title: ["log file"] },
    { id: "crash", x: 845, y: 56, w: 185, h: 86, look: "dashed", title: ["Crash test harness", "kill · restart · verify"] },
    { id: "bench", x: 845, y: 250, w: 185, h: 70, look: "dashed", title: ["Benchmark runner", "YCSB A, B, C, E"] },
    { id: "sqlite", node: "bench", x: 845, y: 380, w: 88, h: 50, look: "plain", title: ["SQLite"] },
    { id: "rocksdb", node: "bench", x: 942, y: 380, w: 88, h: 50, look: "plain", title: ["RocksDB"] },
  ],
  wires: [
    { id: "client-api", d: "M 140 36 V 56", kind: "lane" },
    { id: "api-txn", d: "M 140 142 V 180", kind: "lane" },
    { id: "gc-txn", d: "M 290 223 H 250", kind: "ink" },
    { id: "txn-btree", d: "M 140 266 V 310", kind: "lane" },
    { id: "btree-latch", d: "M 250 353 H 290", kind: "ink" },
    { id: "btree-bp", d: "M 140 396 V 440", kind: "lane" },
    { id: "bp-disk", d: "M 250 483 H 290", kind: "lane" },
    { id: "disk-datafile", d: "M 385 526 V 580", kind: "ink" },
    { id: "txn-wal", d: "M 250 200 H 270 V 160 H 520 V 330 H 560", kind: "lane" },
    { id: "btree-wal", d: "M 220 396 V 420 H 520 V 375 H 560", kind: "lane" },
    { id: "startup-recovery", d: "M 665 150 V 180", kind: "lane" },
    { id: "recovery-wal", d: "M 665 266 V 310", kind: "ink" },
    { id: "recovery-bp", d: "M 770 223 H 795 V 540 H 140 V 526", kind: "ink" },
    { id: "wal-logfile", d: "M 665 396 V 580", kind: "ink" },
    { id: "crash-engine", d: "M 845 99 H 812", kind: "dashed" },
    { id: "bench-engine", d: "M 845 285 H 812", kind: "dashed" },
    { id: "bench-sqlite", d: "M 889 320 V 380", kind: "dashed" },
    { id: "bench-rocksdb", d: "M 986 320 V 380", kind: "dashed" },
  ],
  labels: [
    { x: 152, y: 48, lines: ["client (C++ or Python)"], lane: true, of: ["client-api"] },
    { x: 532, y: 152, lines: ["logged first"], lane: true, of: ["txn-wal", "btree-wal"] },
    { x: 677, y: 168, lines: ["startup"], lane: true, of: ["startup-recovery"] },
    { x: 677, y: 292, lines: ["reads"], of: ["recovery-wal"] },
    { x: 1030, y: 166, lines: ["kill -9 at random,", "then verify"], anchor: "end", of: ["crash-engine"] },
  ],
};

const mobile: Layout = {
  label: 13,
  w: 350,
  h: 772,
  top: 2,
  frame: { x: 2, y: 8, w: 346, h: 502 },
  frameLabels: [{ x: 340, y: 504, lines: ["engine"], mono: true, anchor: "end", of: ["frame"] }],
  boxes: [
    { id: "api", x: 14, y: 24, w: 326, h: 68, look: "key", title: ["Key-value API"], detail: ["get · put · scan · commit"] },
    { id: "txn", x: 14, y: 120, w: 200, h: 68, look: "key", title: ["Txns + MVCC"], detail: ["snapshots"] },
    { id: "gc", x: 226, y: 120, w: 114, h: 68, look: "plain", title: ["GC"] },
    { id: "btree", x: 14, y: 220, w: 200, h: 68, look: "strip", title: ["B+ tree"], detail: ["splits, merges"] },
    { id: "latch", x: 226, y: 220, w: 114, h: 68, look: "plain", title: ["Latches"] },
    { id: "bp", x: 14, y: 320, w: 200, h: 68, look: "strip", title: ["Buffer pool"], detail: ["LRU-K"] },
    { id: "wal", x: 226, y: 320, w: 114, h: 68, look: "strip", title: ["WAL"], detail: ["group commit"] },
    { id: "disk", x: 14, y: 420, w: 200, h: 68, look: "strip", title: ["Disk manager"], detail: ["checksums"] },
    { id: "recovery", x: 226, y: 420, w: 114, h: 68, look: "strip", title: ["Recovery"], detail: ["redo, undo"] },
    { id: "datafile", node: "disk", x: 14, y: 530, w: 200, h: 44, look: "plain", title: ["data file"] },
    { id: "logfile", node: "wal", x: 226, y: 530, w: 114, h: 44, look: "plain", title: ["log file"] },
    { id: "crash", x: 14, y: 610, w: 326, h: 56, look: "dashed", title: ["Crash test harness"] },
    { id: "bench", x: 14, y: 700, w: 200, h: 56, look: "dashed", title: ["Benchmarks"] },
    { id: "sqlite", node: "bench", x: 226, y: 700, w: 114, h: 56, look: "plain", title: ["SQLite", "RocksDB"] },
  ],
  wires: [
    { id: "api-txn", d: "M 114 92 V 120", kind: "lane" },
    { id: "gc-txn", d: "M 226 154 H 214", kind: "ink" },
    { id: "txn-btree", d: "M 114 188 V 220", kind: "lane" },
    { id: "btree-latch", d: "M 214 254 H 226", kind: "ink" },
    { id: "btree-bp", d: "M 114 288 V 320", kind: "lane" },
    { id: "txn-wal", d: "M 214 140 H 220 V 300 H 283 V 320", kind: "lane" },
    { id: "bp-disk", d: "M 114 388 V 420", kind: "lane" },
    { id: "recovery-wal", d: "M 283 420 V 388", kind: "ink" },
    { id: "recovery-bp", d: "M 226 454 H 220 V 354 H 214", kind: "ink" },
    { id: "wal-logfile", d: "M 340 354 H 346 V 552 H 340", kind: "ink" },
    { id: "disk-datafile", d: "M 114 488 V 530", kind: "ink" },
    { id: "crash-engine", d: "M 220 610 V 510", kind: "dashed" },
    { id: "bench-sqlite", d: "M 214 728 H 226", kind: "dashed" },
  ],
  labels: [],
};

const lights: Record<string, string[]> = {
  api: ["api", "txn", "client-api", "api-txn"],
  txn: ["txn", "api", "btree", "gc", "wal", "api-txn", "txn-btree", "gc-txn", "txn-wal"],
  gc: ["gc", "txn", "gc-txn"],
  btree: ["btree", "txn", "latch", "bp", "wal", "txn-btree", "btree-latch", "btree-bp", "btree-wal"],
  latch: ["latch", "btree", "btree-latch"],
  bp: ["bp", "btree", "disk", "recovery", "btree-bp", "bp-disk", "recovery-bp"],
  disk: ["disk", "bp", "datafile", "bp-disk", "disk-datafile"],
  wal: ["wal", "txn", "btree", "recovery", "logfile", "txn-wal", "btree-wal", "recovery-wal", "wal-logfile"],
  recovery: ["recovery", "wal", "bp", "startup-recovery", "recovery-wal", "recovery-bp"],
  crash: ["crash", "crash-engine", "frame"],
  bench: ["bench", "sqlite", "rocksdb", "bench-engine", "bench-sqlite", "bench-rocksdb", "frame"],
};

export const storage: HandSpec = {
  desktop,
  mobile,
  lights,
  ariaLabel:
    "Architecture diagram. A client in C++ or Python calls the key-value API, which runs every operation through the transaction manager with MVCC version chains, cleaned up by a garbage collector. The transaction manager uses the B+ tree, made safe for many threads by latch crabbing, which reads pages through the buffer pool and the disk manager into the data file. The transaction manager and the B+ tree log every change to the write-ahead log, written to the log file before any page. On startup, recovery reads the log and rebuilds the buffer pool. Outside the engine, a crash test harness kills it at random, restarts it and verifies it, and a benchmark runner compares it with SQLite and RocksDB on YCSB workloads. Hover or tap a component to see why it is there.",
};
