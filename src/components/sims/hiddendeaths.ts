import { label, rgba, roundRect, type Sim, type SimEnv } from "./types";

type EventType = "Malfunction" | "Injury" | "Other";
/** R flagged and right, W flagged and wrong, "-" no flag. */
type Call = "R" | "W" | "-";

interface Report {
  type: EventType;
  text: string;
  /** A hand checker found the patient died. */
  death: boolean;
  /** Death words, the FDA outcome field, our classifier. */
  calls: [Call, Call, Call];
}

const REPORTS: Report[] = [
  { type: "Malfunction", text: "the battery was dead when staff checked the unit", death: false, calls: ["W", "-", "-"] },
  { type: "Malfunction", text: "the patient associated with the reported event did not survive", death: true, calls: ["-", "-", "R"] },
  { type: "Malfunction", text: "the pads had expired and the device failed its self-test", death: false, calls: ["W", "-", "-"] },
  { type: "Malfunction", text: "a failure is likely to cause or contribute to death or serious injury", death: false, calls: ["W", "W", "-"] },
  { type: "Injury", text: "a shock was advised but not delivered, and the patient died at the scene", death: true, calls: ["R", "R", "R"] },
  { type: "Other", text: "the patient expired despite resuscitation efforts", death: true, calls: ["R", "-", "-"] },
  { type: "Malfunction", text: "the mask cushion tore during overnight use", death: false, calls: ["-", "-", "-"] },
  { type: "Malfunction", text: "per the family, the user passed away during the night", death: true, calls: ["-", "R", "R"] },
  { type: "Injury", text: "the patient arrested twice before a pulse returned", death: false, calls: ["-", "-", "W"] },
  { type: "Malfunction", text: "the unit shipped with a dead battery and was replaced", death: false, calls: ["W", "-", "-"] },
];

const COLS = [
  { long: "death words", short: "words" },
  { long: "FDA outcome field", short: "outcome" },
  { long: "our classifier", short: "classifier" },
];

/**
 * Right and wrong flags on the 181 hand-checked reports, as ratios. Each snippet stands for a
 * slice of that set, so over one pass the running precision lands on 0.44, 0.50 and 0.93.
 */
const TARGET: [number, number][] = [
  [59, 75],
  [1, 1],
  [27, 2],
];

const WEIGHTS = TARGET.map(([right, wrong], c) => {
  const r = REPORTS.filter((x) => x.calls[c] === "R").length;
  const w = REPORTS.filter((x) => x.calls[c] === "W").length;
  return { right: right / r, wrong: wrong / w };
});

/** Seconds into each report. */
const T = { inEnd: 0.45, judge: [0.75, 1.1, 1.45], truth: 1.85, count: 0.45, out: 3.25, end: 3.65 };

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);

type Verdict = "caught" | "wrong" | "missed" | "quiet";

function verdict(r: Report, c: number): Verdict {
  const call = r.calls[c];
  if (call === "R") return "caught";
  if (call === "W") return "wrong";
  return r.death ? "missed" : "quiet";
}

function wrap(c: CanvasRenderingContext2D, text: string, max: number, lines: number): string[] {
  const words = text.split(" ");
  const out: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (c.measureText(next).width <= max || !line) line = next;
    else {
      out.push(line);
      line = w;
    }
  }
  if (line) out.push(line);
  if (out.length <= lines) return out;
  const kept = out.slice(0, lines);
  let last = kept[lines - 1];
  while (last.length > 1 && c.measureText(`${last}…`).width > max) last = last.slice(0, -1);
  kept[lines - 1] = `${last}…`;
  return kept;
}

/**
 * FDA report snippets arrive one at a time with their official event type. Three detectors
 * judge each one: a death-word search, the FDA's own outcome field and our classifier. A hand
 * check then says whether the patient died, and each detector's running precision moves.
 */
export function hiddendeaths(): Sim {
  let ri = 0;
  let t = 0;
  /** Weighted right and total flags per detector, before the current report. */
  let tally = COLS.map(() => ({ right: 0, flags: 0 }));
  let history: Verdict[][] = COLS.map(() => []);

  const r = () => REPORTS[ri];

  /** Running precision with the current report counted in as far as its tween has gone. */
  const precision = (c: number): number | null => {
    const k = ease((t - T.truth) / T.count);
    const call = r().calls[c];
    const right = tally[c].right + (call === "R" ? WEIGHTS[c].right * k : 0);
    const flags = tally[c].flags + (call === "R" ? WEIGHTS[c].right * k : call === "W" ? WEIGHTS[c].wrong * k : 0);
    return flags > 0.001 ? right / flags : null;
  };

  return {
    reset() {
      ri = 0;
      t = 0;
      tally = COLS.map(() => ({ right: 0, flags: 0 }));
      history = COLS.map(() => []);
    },
    step(dt) {
      t += dt;
      if (t >= T.end) {
        const x = r();
        x.calls.forEach((call, c) => {
          if (call === "R") {
            tally[c].right += WEIGHTS[c].right;
            tally[c].flags += WEIGHTS[c].right;
          } else if (call === "W") tally[c].flags += WEIGHTS[c].wrong;
          history[c] = [...history[c], verdict(x, c)].slice(-REPORTS.length);
        });
        t = 0;
        ri = (ri + 1) % REPORTS.length;
      }
    },
    draw(c, env) {
      const { pal } = env;
      const compact = env.h < 200;
      const family = env.mono.replace(/^\S+ \S+ /, "");
      const font = (size: number, weight = 600) => `${weight} ${size}px ${family}`;
      const pad = compact ? 6 : 12;
      const x = r();

      if (!compact) {
        label(c, env, "finding hidden deaths", pad, 13);
        label(c, env, `report ${ri + 1} of ${REPORTS.length}`, env.w - pad, 13, "right");
      }

      // The report card slides in from the right and out to the left.
      const cardY = compact ? 4 : 24;
      const cardH = compact ? 54 : 62;
      const cardW = env.w - pad * 2;
      const slide = t < T.inEnd ? (1 - ease(t / T.inEnd)) * 60 : t > T.out ? -ease((t - T.out) / (T.end - T.out)) * 60 : 0;
      const alpha = t < T.inEnd ? clamp(t / T.inEnd) : t > T.out ? 1 - clamp((t - T.out) / (T.end - T.out)) : 1;
      c.save();
      c.globalAlpha = alpha;
      c.translate(slide, 0);
      roundRect(c, pad, cardY, cardW, cardH, 8);
      c.fillStyle = "rgba(255, 255, 255, 0.05)";
      c.fill();
      c.strokeStyle = "rgba(255, 255, 255, 0.18)";
      c.lineWidth = 1;
      c.stroke();

      // Official event type badge.
      const badgeText = compact ? x.type : `event type: ${x.type}`;
      c.font = font(compact ? 9 : 10);
      const bw = c.measureText(badgeText).width + 12;
      const badgeColor = x.type === "Injury" ? pal.warn : pal.muted;
      roundRect(c, pad + 8, cardY + 7, bw, compact ? 14 : 16, 4);
      c.fillStyle = rgba(badgeColor, 0.2);
      c.fill();
      c.strokeStyle = badgeColor;
      c.stroke();
      c.fillStyle = pal.text;
      c.textAlign = "left";
      c.textBaseline = "alphabetic";
      c.fillText(badgeText, pad + 14, cardY + (compact ? 17.5 : 19));

      // What a hand checker found.
      if (t >= T.truth) {
        c.globalAlpha = alpha * clamp((t - T.truth) / 0.25);
        c.font = font(compact ? 9 : 10.5);
        c.textAlign = "right";
        c.fillStyle = x.death ? pal.bad : pal.muted;
        const truth = x.death ? (compact ? "patient died" : "hand check: patient died") : compact ? "no death" : "hand check: no death";
        c.fillText(truth, pad + cardW - 10, cardY + (compact ? 17.5 : 19));
        c.textAlign = "left";
        c.globalAlpha = alpha;
      }

      // The snippet.
      c.font = font(compact ? 9.5 : 11.5, 500);
      c.fillStyle = pal.text;
      const lines = wrap(c, `“${x.text}”`, cardW - 20, 2);
      const lh = compact ? 12.5 : 15;
      lines.forEach((ln, i) => c.fillText(ln, pad + 10, cardY + (compact ? 33 : 38) + i * lh));
      c.restore();

      // The three detectors.
      const gap = compact ? 5 : 10;
      const colY = cardY + cardH + (compact ? 6 : 12);
      const colH = env.h - colY - (compact ? 4 : 8);
      const colW = (env.w - pad * 2 - gap * 2) / 3;
      COLS.forEach((col, ci) => {
        const cx = pad + ci * (colW + gap);
        const ours = ci === 2;
        const tint = ours ? env.lane : pal.muted;

        roundRect(c, cx, colY, colW, colH, 8);
        c.fillStyle = ours ? rgba(env.lane, 0.08) : "rgba(255, 255, 255, 0.03)";
        c.fill();
        c.strokeStyle = ours ? rgba(env.lane, 0.6) : "rgba(255, 255, 255, 0.16)";
        c.lineWidth = ours ? 1.3 : 1;
        c.stroke();

        c.font = font(compact ? 9 : 10.5);
        c.textAlign = "center";
        c.fillStyle = ours ? env.lane : pal.text;
        const name = c.measureText(col.long).width < colW - 12 ? col.long : col.short;
        c.fillText(name, cx + colW / 2, colY + (compact ? 13 : 17));

        // This report's verdict.
        const at = T.judge[ci];
        if (t >= at && t < T.end) {
          const v = verdict(x, ci);
          const a = clamp((t - at) / 0.2) * (t > T.out ? 1 - clamp((t - T.out) / (T.end - T.out)) : 1);
          const text = { caught: "✓ caught", wrong: "✗ wrong", missed: "missed", quiet: "no flag" }[v];
          const color = v === "caught" ? pal.good : v === "wrong" ? pal.bad : pal.muted;
          const vy = colY + (compact ? 34 : 46);
          c.globalAlpha = a * (v === "quiet" ? 0.6 : 1);
          if (v === "caught" || v === "wrong") {
            const vw = Math.min(colW - 12, compact ? 64 : 92);
            roundRect(c, cx + (colW - vw) / 2, vy - (compact ? 12 : 15), vw, compact ? 17 : 22, 5);
            c.fillStyle = rgba(color, 0.18);
            c.fill();
            c.strokeStyle = color;
            c.stroke();
          }
          c.font = font(compact ? 10 : 12.5, 700);
          c.fillStyle = color;
          c.fillText(text, cx + colW / 2, vy);
          c.globalAlpha = 1;
        }

        // Earlier verdicts, oldest on the left.
        const dotY = colY + (compact ? 50 : 70);
        const dots = history[ci];
        const step = Math.min(compact ? 7 : 10, (colW - 16) / REPORTS.length);
        const startX = cx + colW / 2 - ((REPORTS.length - 1) * step) / 2;
        for (let i = 0; i < REPORTS.length; i++) {
          const v = dots[dots.length - REPORTS.length + i];
          const px = startX + i * step;
          c.beginPath();
          c.arc(px, dotY, compact ? 2.2 : 3, 0, Math.PI * 2);
          if (!v || v === "quiet") {
            c.strokeStyle = "rgba(255, 255, 255, 0.18)";
            c.lineWidth = 1;
            c.stroke();
          } else {
            c.fillStyle = v === "caught" ? pal.good : v === "wrong" ? pal.bad : pal.muted;
            c.fill();
          }
        }

        // Running precision.
        const p = precision(ci);
        const barX = cx + 8;
        const barW = colW - 16;
        const barH = compact ? 4 : 6;
        const barY = colY + colH - (compact ? 8 : 12);
        roundRect(c, barX, barY, barW, barH, 3);
        c.fillStyle = "rgba(255, 255, 255, 0.08)";
        c.fill();
        if (p !== null) {
          roundRect(c, barX, barY, Math.max(barH, barW * p), barH, 3);
          c.fillStyle = tint;
          c.fill();
        }
        c.font = font(compact ? 9 : 11);
        c.fillStyle = ours ? env.lane : pal.text;
        const value = p === null ? "–" : p.toFixed(2);
        c.fillText(compact ? value : `precision ${value}`, cx + colW / 2, barY - (compact ? 4 : 7));
        c.textAlign = "left";
      });
    },
  };
}
