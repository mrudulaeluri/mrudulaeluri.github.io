import type { HandSpec, Layout } from "../HandDiagram";

/**
 * SkillLedger: the browser reaches a Flask app (run by Gunicorn), which talks to PostgreSQL
 * through SQLAlchemy. Inside the database, mentor decisions pass the decision guard and the
 * status sync trigger, which updates the internship and calls the ledger append trigger
 * (lock, then hash). Posts and postings pass the feed and posting guards. The admin ledger
 * page runs the chain verifier, and block triggers refuse any edit to the ledger. The test
 * and load harness drives the app and the database from outside.
 */

const desktop: Layout = (() => {
  // Three columns inside the database frame, and three rows.
  const col = [330, 570, 810];
  const row = [340, 470, 600];
  const mid = row.map((y) => y + 34);
  return {
    label: 14,
    w: 1044,
    h: 760,
    top: 18,
    frame: { x: 290, y: 270, w: 734, h: 470 },
    frameLabels: [
      { x: 330, y: 722, lines: ["PostgreSQL 16 · 7 triggers"], mono: true, of: ["frame"] },
      { x: 1006, y: 722, lines: ["pgcrypto · SHA-256"], mono: true, lane: true, anchor: "end", of: ["frame"] },
    ],
    boxes: [
      { id: "browser", x: 30, y: 30, w: 210, h: 50, look: "tint" },
      { id: "flask", x: 30, y: 140, w: 210, h: 86, look: "strip", title: ["Flask app"], detail: ["6 blueprints", "role-checked routes"] },
      { id: "gunicorn", x: 290, y: 140, w: 170, h: 68, look: "strip", detail: ["4 workers"] },
      { id: "sqla", x: 30, y: 262, w: 210, h: 68, look: "strip", title: ["SQLAlchemy"], detail: ["+ Flask-Login"] },
      { id: "harness", x: 830, y: 120, w: 190, h: 66, look: "dashed", title: ["Test + load", "harness"] },
      { id: "guards", x: col[0], y: row[0], w: 200, h: 68, look: "strip", title: ["Feed + post guards"], detail: ["verified only"] },
      { id: "schema", x: col[1], y: row[0], w: 200, h: 68, look: "strip", detail: ["15 tables · 15 indexes"] },
      { id: "block", x: col[2], y: row[0], w: 196, h: 68, look: "strip", detail: ["edits raise errors"] },
      { id: "decision", x: col[0], y: row[1], w: 200, h: 68, look: "strip", title: ["Decision guard"], detail: ["decide once"] },
      { id: "sync", x: col[1], y: row[1], w: 200, h: 68, look: "strip", title: ["Status sync"], detail: ["same transaction"] },
      { id: "append", x: col[2], y: row[1], w: 196, h: 68, look: "strip", title: ["Ledger append"], detail: ["advisory lock"] },
      { id: "verifier", x: col[0], y: row[2], w: 200, h: 68, look: "strip", detail: ["verify_ledger_chain()"] },
      { id: "ledger", x: col[2], y: row[2], w: 196, h: 92, look: "key", detail: ["one global chain", "append-only"] },
    ],
    wires: [
      { id: "browser-flask", d: "M 135 80 V 140", kind: "ink" },
      { id: "gunicorn-flask", d: "M 290 174 H 240", kind: "ink" },
      { id: "flask-sqla", d: "M 135 226 V 262", kind: "ink" },
      { id: "harness-flask", d: "M 925 120 V 104 H 200 V 140", kind: "dashed" },
      { id: "harness-frame", d: "M 925 186 V 270", kind: "dashed" },
      { id: "sql-schema", d: "M 240 296 H 670 V 340", kind: "ink" },
      { id: "sql-guards", d: `M 135 330 V ${mid[0]} H ${col[0]}`, kind: "ink" },
      { id: "sql-decision", d: `M 135 330 V ${mid[1]} H ${col[0]}`, kind: "ink" },
      { id: "sql-verifier", d: `M 135 330 V ${mid[2]} H ${col[0]}`, kind: "ink" },
      { id: "guards-schema", d: `M 530 ${mid[0]} H 570`, kind: "ink" },
      { id: "decision-sync", d: `M 530 ${mid[1]} H 570`, kind: "lane" },
      { id: "sync-schema", d: `M 670 ${row[1]} V 408`, kind: "ink" },
      { id: "sync-append", d: `M 770 ${mid[1]} H 810`, kind: "lane" },
      { id: "append-ledger", d: "M 908 538 V 600", kind: "lane" },
      { id: "verifier-ledger", d: `M 530 ${mid[2]} H 810`, kind: "ink" },
      { id: "block-ledger", d: `M 1006 ${mid[0]} H 1016 V 660 H 1006`, kind: "dashed" },
    ],
    labels: [
      { x: 560, y: 288, lines: ["parameterized queries"], anchor: "end", of: ["sql-schema"] },
      { x: 148, y: mid[0] - 26, lines: ["student posts,", "company postings"], of: ["sql-guards"] },
      { x: 148, y: mid[1] - 26, lines: ["mentor approve", "or reject"], lane: true, of: ["sql-decision"] },
      { x: 148, y: mid[2] - 26, lines: ["admin ledger", "page"], of: ["sql-verifier"] },
      { x: 682, y: 445, lines: ["internship status"], of: ["sync-schema"] },
      { x: 896, y: 574, lines: ["lock, then hash"], lane: true, anchor: "end", of: ["append-ledger"] },
      { x: 670, y: mid[2] - 10, lines: ["recomputes every hash"], anchor: "middle", of: ["verifier-ledger"] },
      { x: 938, y: 238, lines: ["pytest · k6"], of: ["harness-frame", "harness-flask"] },
    ],
  };
})();

const mobile: Layout = (() => {
  // Two columns inside the database frame.
  const A = 12;
  const B = 188;
  const W = 150;
  const ca = A + W / 2;
  const cb = B + W / 2;
  const row = [400, 520, 640];
  const mid = row.map((y) => y + 34);
  return {
    label: 13,
    w: 350,
    h: 1014,
    top: 10,
    frame: { x: 2, y: 350, w: 346, h: 656 },
    frameLabels: [
      { x: 12, y: 990, lines: ["PostgreSQL 16 · 7 triggers"], mono: true, of: ["frame"] },
    ],
    boxes: [
      { id: "browser", x: 10, y: 20, w: 170, h: 48, look: "tint", title: ["Browser · 4 roles"] },
      { id: "harness", x: 200, y: 14, w: 140, h: 60, look: "dashed", title: ["Test + load", "harness"] },
      { id: "flask", x: 10, y: 120, w: 200, h: 86, look: "strip", title: ["Flask app"], detail: ["6 blueprints", "role-checked routes"] },
      { id: "gunicorn", x: 230, y: 129, w: 94, h: 68, look: "strip", detail: ["4 workers"] },
      { id: "sqla", x: 10, y: 250, w: 200, h: 68, look: "strip", title: ["SQLAlchemy"], detail: ["+ Flask-Login"] },
      { id: "decision", x: A, y: row[0], w: W, h: 68, look: "strip", title: ["Decision guard"], detail: ["decide once"] },
      { id: "guards", x: B, y: row[0], w: W, h: 68, look: "strip", title: ["Post guards"], detail: ["verified only"] },
      { id: "sync", x: A, y: row[1], w: W, h: 68, look: "strip", title: ["Status sync"], detail: ["same transaction"] },
      { id: "schema", x: B, y: row[1], w: W, h: 68, look: "strip", title: ["Schema"], detail: ["15 tables"] },
      { id: "append", x: A, y: row[2], w: W, h: 68, look: "strip", title: ["Ledger append"], detail: ["advisory lock"] },
      { id: "block", x: B, y: row[2], w: W, h: 68, look: "strip", detail: ["edits raise errors"] },
      { id: "ledger", x: A, y: 770, w: 326, h: 80, look: "key", detail: ["one global chain · append-only"] },
      { id: "verifier", x: A, y: 900, w: W, h: 68, look: "strip", detail: ["SQL + Python"] },
    ],
    wires: [
      { id: "browser-flask", d: "M 95 68 V 120", kind: "ink" },
      { id: "harness-flask", d: "M 230 74 V 98 H 170 V 120", kind: "dashed" },
      { id: "harness-frame", d: "M 332 74 V 350", kind: "dashed" },
      { id: "gunicorn-flask", d: "M 230 163 H 210", kind: "ink" },
      { id: "flask-sqla", d: "M 110 206 V 250", kind: "ink" },
      { id: "sql-schema", d: "M 110 318 V 350", kind: "ink" },
      { id: "sql-decision", d: `M 110 318 V 374 H ${ca} V ${row[0]}`, kind: "lane" },
      { id: "sql-guards", d: `M 110 318 V 374 H ${cb} V ${row[0]}`, kind: "ink" },
      { id: "sql-verifier", d: `M 110 318 V 374 H 342 V 934 H ${A + W}`, kind: "ink" },
      { id: "decision-sync", d: `M ${ca} ${row[0] + 68} V ${row[1]}`, kind: "lane" },
      { id: "guards-schema", d: `M ${cb} ${row[0] + 68} V ${row[1]}`, kind: "ink" },
      { id: "sync-schema", d: `M ${A + W} ${mid[1]} H ${B}`, kind: "ink" },
      { id: "sync-append", d: `M ${ca} ${row[1] + 68} V ${row[2]}`, kind: "lane" },
      { id: "append-ledger", d: `M ${ca} ${row[2] + 68} V 770`, kind: "lane" },
      { id: "block-ledger", d: `M ${cb} ${row[2] + 68} V 770`, kind: "dashed" },
      { id: "verifier-ledger", d: `M ${ca} 900 V 850`, kind: "ink" },
    ],
    labels: [
      { x: 122, y: 340, lines: ["queries"], of: ["sql-schema"] },
      { x: 334, y: 924, lines: ["admin ledger page"], anchor: "end", of: ["sql-verifier"] },
      { x: ca + 10, y: 745, lines: ["lock, then hash"], lane: true, of: ["append-ledger"] },
      { x: ca + 10, y: 880, lines: ["recomputes hashes"], of: ["verifier-ledger"] },
    ],
  };
})();

const lights: Record<string, string[]> = {
  browser: ["browser", "flask", "browser-flask"],
  gunicorn: ["gunicorn", "flask", "gunicorn-flask"],
  flask: ["flask", "browser", "gunicorn", "sqla", "harness", "browser-flask", "gunicorn-flask", "flask-sqla", "harness-flask"],
  sqla: [
    "sqla",
    "flask",
    "schema",
    "guards",
    "decision",
    "verifier",
    "flask-sqla",
    "sql-schema",
    "sql-guards",
    "sql-decision",
    "sql-verifier",
    "frame",
  ],
  schema: ["schema", "sqla", "guards", "sync", "sql-schema", "guards-schema", "sync-schema", "frame"],
  guards: ["guards", "sqla", "schema", "sql-guards", "guards-schema"],
  decision: ["decision", "sqla", "sync", "sql-decision", "decision-sync"],
  sync: ["sync", "decision", "schema", "append", "decision-sync", "sync-schema", "sync-append"],
  append: ["append", "sync", "ledger", "sync-append", "append-ledger"],
  ledger: ["ledger", "append", "verifier", "block", "append-ledger", "verifier-ledger", "block-ledger"],
  block: ["block", "ledger", "block-ledger"],
  verifier: ["verifier", "sqla", "ledger", "sql-verifier", "verifier-ledger"],
  harness: ["harness", "flask", "frame", "harness-flask", "harness-frame"],
};

export const skillledger: HandSpec = {
  desktop,
  mobile,
  lights,
  ariaLabel:
    "Architecture diagram. Browsers for four roles reach a Flask app with six blueprints, run by Gunicorn, which talks to PostgreSQL through SQLAlchemy and Flask-Login. Inside PostgreSQL, a mentor's approve or reject passes the decision guard trigger, then the status sync trigger, which updates the internship's status and calls the ledger append trigger. That trigger takes a lock and computes the hash before writing to the verification ledger. Student posts and company postings pass the feed and posting guard triggers. The admin ledger page runs the chain verifier against the ledger, and block triggers make edits to the ledger raise errors. A test and load harness drives the app and the database. Hover or tap a component to see why it is there.",
};
