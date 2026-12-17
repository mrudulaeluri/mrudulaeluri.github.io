import { label, mulberry32, rgba, roundRect, type Sim, type SimEnv } from "./types";

interface Op {
  t: number;
  tx: 1 | 2 | 3;
  text: string;
  /** A write: the key it changes, and the page that key lives on. */
  key?: string;
  page?: number;
  commit?: boolean;
}

/** T1 and T2 commit; T3 is the long reader on an old snapshot, caught mid-write by the crash. */
const OPS: Op[] = [
  { t: 0.2, tx: 3, text: "begin @ snap 1" },
  { t: 0.4, tx: 1, text: "put k1", key: "k1", page: 0 },
  { t: 0.9, tx: 1, text: "put k7 = v2", key: "k7", page: 2 },
  { t: 1.0, tx: 3, text: "get k7 → v1" },
  { t: 1.25, tx: 2, text: "put k4", key: "k4", page: 1 },
  { t: 1.6, tx: 1, text: "commit", commit: true },
  { t: 2.2, tx: 2, text: "put k7 = v3", key: "k7", page: 2 },
  { t: 2.5, tx: 3, text: "get k7 → v1" },
  { t: 3.0, tx: 2, text: "commit", commit: true },
  { t: 3.35, tx: 3, text: "put k9", key: "k9", page: 4 },
  { t: 3.8, tx: 3, text: "put k2", key: "k2", page: 3 },
  { t: 4.25, tx: 3, text: "put k5", key: "k5", page: 5 },
];

/** Seconds into each loop, after the crash. */
const P = { analysis: 0.6, redo: 1.8, undo: 3.4, verify: 4.6, out: 7.2, end: 7.8 };
const PAGES = 6;
const HUES: Record<1 | 2 | 3, number> = { 1: 200, 2: 38, 3: 290 };

const clamp = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Three transactions run at once: each write appends a record to the write-ahead log and dirties
 * a page in the buffer pool, while a long reader keeps reading the old version of k7 as writers
 * commit newer ones. A kill -9 lands at a random point, the pool empties, and recovery runs its
 * analysis, redo and undo passes over the log before a verifier checks every key.
 */
export function crashrecover(): Sim {
  let t = 0;
  let runs = 0;
  let rand = mulberry32(21);
  let killAt = 3.6;

  const pickKill = () => {
    killAt = 3.45 + rand() * 0.95;
  };

  return {
    reset() {
      t = 0;
      runs = 0;
      rand = mulberry32(21);
      pickKill();
    },
    step(dt) {
      t += dt;
      if (t >= killAt + P.end) {
        t = 0;
        runs += 1;
        pickKill();
      }
    },
    draw(c, env: SimEnv) {
      const { pal } = env;
      const compact = env.h < 200;
      const dark = pal.text === "#e6edf7";
      const family = env.mono.replace(/^\S+ \S+ /, "");
      const font = (size: number, weight = 600) => `${weight} ${size}px ${family}`;
      const hue = (tx: 1 | 2 | 3, a = 1) => `hsla(${HUES[tx]}, ${dark ? 80 : 70}%, ${dark ? 64 : 42}%, ${a})`;
      const pad = compact ? 6 : 12;
      c.textBaseline = "alphabetic";

      const crashed = t >= killAt;
      const since = t - killAt;
      const fade = crashed && since > P.out ? 1 - clamp((since - P.out) / (P.end - P.out)) : 1;
      const happened = OPS.filter((o) => o.t <= Math.min(t, killAt));
      const committed = new Set(happened.filter((o) => o.commit).map((o) => o.tx));
      const log = happened.filter((o) => o.key || o.commit);
      const loser = (o: Op) => !committed.has(o.tx);

      // Recovery progress.
      const phase = !crashed
        ? "running"
        : since < P.analysis
          ? "crashed"
          : since < P.redo
            ? "analysis"
            : since < P.undo
              ? "redo"
              : since < P.verify
                ? "undo"
                : "verify";
      const redoK = clamp((since - P.redo) / (P.undo - P.redo));
      const undoK = clamp((since - P.undo) / (P.verify - P.undo));

      if (!compact) {
        label(c, env, "crash and recover", pad, 13);
        label(c, env, `crash runs: ${runs + (phase === "verify" ? 1 : 0)} · failures: 0`, env.w - pad, 13, "right");
      }

      // Layout.
      const top = compact ? 4 : 26;
      const walH = compact ? 16 : 26;
      const walY = env.h - (compact ? 20 : 44) - walH;
      const lanesW = compact ? env.w * 0.58 : env.w * 0.46;
      const laneH = Math.min(compact ? 22 : 34, (walY - top - (compact ? 6 : 14)) / 3);
      const mx = Math.max(pad + lanesW + 18, env.w * 0.55);
      const bx = compact ? pad + lanesW + 8 : env.w * 0.79;
      const bw = env.w - pad - bx;

      c.globalAlpha = fade;

      // Transaction lanes.
      ([1, 2, 3] as const).forEach((tx, i) => {
        const y = top + i * laneH;
        c.font = font(compact ? 8 : 10, 700);
        c.textAlign = "left";
        c.fillStyle = hue(tx);
        c.fillText(`T${tx}`, pad, y + laneH / 2 + 3);
        let x = pad + (compact ? 18 : 26);
        const ops = happened.filter((o) => o.tx === tx);
        const rolledBack = crashed && loser({ tx } as Op) && undoK > 0;
        for (const o of ops) {
          c.font = font(compact ? 7 : 9.5, 600);
          const text = compact ? (o.commit ? "✓" : o.key ? "w" : "r") : o.text;
          const w = c.measureText(text).width + (compact ? 6 : 10);
          if (x + w > pad + lanesW) break;
          const h = laneH - (compact ? 8 : 12);
          const yy = y + (laneH - h) / 2;
          roundRect(c, x, yy, w, h, 4);
          const isWrite = !!o.key;
          c.fillStyle = o.commit ? rgba(pal.good, 0.18) : isWrite ? hue(tx, 0.18) : "rgba(255, 255, 255, 0.04)";
          c.fill();
          c.strokeStyle = o.commit ? pal.good : isWrite ? hue(tx, 0.8) : "rgba(255, 255, 255, 0.25)";
          c.lineWidth = 1;
          c.stroke();
          c.fillStyle = o.commit ? pal.good : rolledBack && isWrite ? pal.muted : pal.text;
          c.fillText(text, x + (compact ? 3 : 5), yy + h / 2 + (compact ? 2.5 : 3.5));
          if (rolledBack && isWrite) {
            c.strokeStyle = rgba(pal.bad, 0.8);
            c.beginPath();
            c.moveTo(x + 2, yy + h / 2);
            c.lineTo(x + w - 2, yy + h / 2);
            c.stroke();
          }
          x += w + (compact ? 3 : 6);
        }
        if (crashed && loser({ tx } as Op) && ops.some((o) => o.key) && !compact) {
          c.font = font(9, 700);
          c.fillStyle = undoK >= 1 ? pal.muted : pal.bad;
          c.fillText(undoK >= 1 ? "rolled back" : "uncommitted", x + 2, y + laneH / 2 + 3);
        }
      });

      // MVCC: the version chain of k7 and the reader holding snapshot 1.
      if (!compact) {
        const vx = mx;
        const vy = top + 4;
        c.font = font(10, 600);
        c.textAlign = "left";
        c.fillStyle = pal.muted;
        c.fillText("k7 versions", vx, vy + 8);
        const versions: { name: string; tx?: 1 | 2; at: number; commitAt: number }[] = [
          { name: "v1", at: 0, commitAt: 0 },
          { name: "v2", tx: 1, at: 0.9, commitAt: 1.6 },
          { name: "v3", tx: 2, at: 2.2, commitAt: 3.0 },
        ];
        const vw = 38;
        const vh = 24;
        const cy = vy + 16;
        versions.forEach((v, i) => {
          if (t < v.at && !crashed) return;
          if (crashed && v.at > killAt) return;
          const x = vx + i * (vw + 18);
          const isCommitted = (crashed ? v.commitAt <= killAt : t >= v.commitAt) || v.at === 0;
          roundRect(c, x, cy, vw, vh, 5);
          c.fillStyle = v.tx ? hue(v.tx, 0.18) : "rgba(255, 255, 255, 0.06)";
          c.fill();
          c.strokeStyle = v.tx ? hue(v.tx, 0.9) : "rgba(255, 255, 255, 0.45)";
          c.setLineDash(isCommitted ? [] : [3, 3]);
          c.stroke();
          c.setLineDash([]);
          c.font = font(10, 700);
          c.textAlign = "center";
          c.fillStyle = pal.text;
          c.fillText(v.name, x + vw / 2, cy + vh / 2 + 4);
          if (i > 0) {
            c.strokeStyle = "rgba(255, 255, 255, 0.4)";
            c.beginPath();
            c.moveTo(x - 16, cy + vh / 2);
            c.lineTo(x - 3, cy + vh / 2);
            c.stroke();
          }
        });
        // The reader's arrow to v1.
        if (t >= 0.2) {
          const rx = vx + vw / 2;
          c.strokeStyle = hue(3, 0.9);
          c.lineWidth = 1.2;
          c.beginPath();
          c.moveTo(rx, cy + vh + 16);
          c.lineTo(rx, cy + vh + 3);
          c.stroke();
          c.beginPath();
          c.moveTo(rx - 4, cy + vh + 8);
          c.lineTo(rx, cy + vh + 3);
          c.lineTo(rx + 4, cy + vh + 8);
          c.stroke();
          c.font = font(9.5, 600);
          c.textAlign = "left";
          c.fillStyle = hue(3);
          c.fillText("T3 reads v1 (snapshot 1)", vx, cy + vh + 28);
          c.fillStyle = pal.muted;
          c.fillText(t >= 3.0 || crashed ? "while v3 commits: neither waits" : "writers add versions, no locks", vx, cy + vh + 42);
        }
      }

      // Buffer pool.
      c.font = font(compact ? 7.5 : 10, 600);
      c.textAlign = "left";
      c.fillStyle = pal.muted;
      c.fillText(compact ? "buffer pool" : "buffer pool · dirty tinted", bx, top + (compact ? 6 : 8));
      const cols = 3;
      const pg = compact ? 4 : 8;
      const pw = (bw - pg * (cols - 1)) / cols;
      const ph = compact ? 16 : 30;
      for (let i = 0; i < PAGES; i++) {
        const x = bx + (i % cols) * (pw + pg);
        const y = top + (compact ? 10 : 16) + Math.floor(i / cols) * (ph + pg);
        // Which write last touched this page, before the crash or once redo replays it.
        const writes = log.filter((o) => o.page === i);
        let shown: Op | undefined;
        if (!crashed) shown = writes[writes.length - 1];
        else if (phase === "redo" || phase === "undo" || phase === "verify") {
          const upTo = phase === "redo" ? Math.floor(redoK * log.length) : log.length;
          const replayed = writes.filter((o) => log.indexOf(o) < upTo);
          shown = replayed[replayed.length - 1];
          if (shown && loser(shown) && (phase === "verify" || undoK * log.length >= log.length - log.indexOf(shown))) shown = undefined;
        }
        const empty = crashed && (phase === "crashed" || phase === "analysis");
        roundRect(c, x, y, pw, ph, 4);
        c.fillStyle = shown ? hue(shown.tx, 0.28) : empty ? "rgba(255, 255, 255, 0.015)" : "rgba(255, 255, 255, 0.05)";
        c.fill();
        c.strokeStyle = shown ? hue(shown.tx, 0.9) : "rgba(255, 255, 255, 0.2)";
        c.setLineDash(empty ? [3, 3] : []);
        c.lineWidth = 1;
        c.stroke();
        c.setLineDash([]);
        c.font = font(compact ? 7 : 9, 600);
        c.textAlign = "center";
        c.fillStyle = shown ? pal.text : pal.muted;
        c.fillText(shown ? `P${i} ${shown.key}` : `P${i}`, x + pw / 2, y + ph / 2 + 3);
      }

      // Write-ahead log.
      c.font = font(compact ? 7.5 : 10, 600);
      c.textAlign = "left";
      c.fillStyle = pal.muted;
      c.fillText("write-ahead log", pad, walY - (compact ? 3 : 6));
      const lx = pad;
      const lw = env.w - pad * 2;
      const rw = Math.min(compact ? 30 : 74, (lw - 4) / OPS.length);
      log.forEach((o, i) => {
        const x = lx + i * rw;
        roundRect(c, x, walY, rw - 3, walH, 3);
        const undone = crashed && loser(o) && (phase === "verify" || (phase === "undo" && undoK * log.length >= log.length - i));
        c.fillStyle = o.commit ? rgba(pal.good, 0.2) : hue(o.tx, undone ? 0.06 : 0.22);
        c.fill();
        c.strokeStyle = o.commit ? pal.good : undone ? rgba(pal.bad, 0.7) : hue(o.tx, 0.8);
        c.lineWidth = 1;
        c.stroke();
        c.font = font(compact ? 6.5 : 9, 600);
        c.textAlign = "center";
        c.fillStyle = undone ? pal.muted : pal.text;
        c.fillText(compact ? `${i + 1}` : `${i + 1} T${o.tx} ${o.commit ? "ok" : o.key}`, x + (rw - 3) / 2, walY + walH / 2 + 3);
        if (undone) {
          c.strokeStyle = rgba(pal.bad, 0.8);
          c.beginPath();
          c.moveTo(x + 3, walY + walH / 2);
          c.lineTo(x + rw - 6, walY + walH / 2);
          c.stroke();
        }
      });
      // The recovery cursor: forward for analysis and redo, backward for undo.
      if (crashed && phase !== "crashed" && phase !== "verify") {
        const k =
          phase === "analysis" ? clamp((since - P.analysis) / (P.redo - P.analysis)) : phase === "redo" ? redoK : 1 - undoK;
        const x = lx + k * log.length * rw;
        c.strokeStyle = phase === "undo" ? pal.bad : env.lane;
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x, walY - 3);
        c.lineTo(x, walY + walH + 3);
        c.stroke();
      }

      // The kill, and the status line.
      if (crashed && since < 0.6) {
        c.globalAlpha = fade * (1 - since / 0.6) * 0.25;
        c.fillStyle = pal.bad;
        c.fillRect(0, 0, env.w, env.h);
        c.globalAlpha = fade;
      }
      const sy = env.h - (compact ? 5 : 12);
      c.font = font(compact ? 8 : 10.5, 700);
      c.textAlign = "left";
      const status: [string, string] =
        phase === "running"
          ? [compact ? "running · WAL first, then pages" : "running · every change hits the log before its page", pal.muted]
          : phase === "crashed"
            ? ["kill -9 · buffer pool lost", pal.bad]
            : phase === "analysis"
              ? [compact ? "recovery: analysis" : "recovery · analysis: scan the log, find T3 uncommitted", env.lane]
              : phase === "redo"
                ? [compact ? "recovery: redo" : "recovery · redo: replay every record forward", env.lane]
                : phase === "undo"
                  ? [compact ? "recovery: undo T3" : "recovery · undo: roll back T3, moving backward", pal.bad]
                  : [
                      compact
                        ? "✓ committed kept · T3 gone"
                        : "✓ k1 k4 k7=v3 present · T3's writes gone · 0 failures",
                      pal.good,
                    ];
      c.fillStyle = status[1];
      c.fillText(status[0], pad, sy);
      if (compact) {
        c.textAlign = "right";
        c.fillStyle = pal.muted;
        c.fillText(`runs ${runs + (phase === "verify" ? 1 : 0)} · fail 0`, env.w - pad, sy);
      }
      c.globalAlpha = 1;
    },
  };
}
