import { label, mulberry32, rgba, roundRect, type Sim, type SimEnv } from "./types";

/** 0 SQL, 1 ICD graph, 2 notes. */
type Src = 0 | 1 | 2;

const SRC_LONG = ["SQL", "ICD graph", "notes"];
const SRC_SHORT = ["SQL", "ICD", "notes"];
const BUDGET = 8192;

interface Question {
  cls: string;
  text: string;
  /** Sources the classifier picks. */
  need: Src[];
  /** Probe readout. Every number in it counts up from zero. Empty when there is no order to choose. */
  probes: string;
  /** Candidate plans, cheapest first: name and relative cost. */
  plans: [string, number][];
  /** The evidence check fails and the planner falls back to the last, wider plan. */
  fallback?: boolean;
  /** Tokens sent by query-all, by the planner, and added by the fallback. */
  all: number;
  plan: number;
  extra?: number;
  /** Whether query-all still gets it right. */
  allRight: boolean;
}

const QUESTIONS: Question[] = [
  {
    cls: "A · lab value",
    text: "Latest potassium for admission 2041?",
    need: [0],
    probes: "",
    plans: [
      ["SQL latest()", 0.4],
      ["SQL then search", 2.9],
    ],
    all: 8192,
    plan: 420,
    allRight: false,
  },
  {
    cls: "B · diagnosis category",
    text: "Any heart failure diagnosis in admission 3307?",
    need: [1, 0],
    probes: "graph 14 codes",
    plans: [
      ["expand, then SQL", 0.9],
      ["expand, SQL, search", 3.4],
      ["search, then SQL", 4.1],
    ],
    all: 7800,
    plan: 1600,
    allRight: false,
  },
  {
    cls: "C · symptom from notes",
    text: "Did the notes mention chest pain?",
    need: [2],
    probes: "trial search 20",
    plans: [
      ["search notes", 1.6],
      ["SQL, then search", 2.2],
    ],
    all: 7900,
    plan: 2100,
    allRight: true,
  },
  {
    cls: "D · mix",
    text: "Was potassium high when notes mention fatigue?",
    need: [0, 2],
    probes: "rows 34 · f/N 0.12 · trial 20",
    plans: [
      ["filter-first", 1.8],
      ["search-first", 3.1],
      ["wider: + ICD", 4.6],
    ],
    fallback: true,
    all: 8100,
    plan: 1700,
    extra: 1200,
    allRight: false,
  },
];

/** Seconds into each question. */
const T = {
  light: 0.6,
  fillAll0: 0.9,
  fillAll1: 3.8,
  probe0: 1.0,
  probe1: 2.0,
  plans0: 2.1,
  run: 3.0,
  fill1: 3.8,
  check: 4.0,
  wide: 4.4,
  fill2: 5.0,
  out: 6.6,
  end: 7.2,
};

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

/** Counts every number in a readout up from zero. */
function countUp(text: string, k: number): string {
  return text.replace(/\d+(\.\d+)?/g, (m) => {
    const decimals = m.includes(".") ? m.split(".")[1].length : 0;
    return (parseFloat(m) * k).toFixed(decimals);
  });
}

interface Particle {
  x0: number;
  y0: number;
  side: 0 | 1;
  t: number;
  color: string;
}

interface Geo {
  compact: boolean;
  qY: number;
  top: number;
  bottom: number;
  W: number;
  xs: [number, number];
  srcY: number;
  srcH: number;
  pillW: number;
  probeY: number;
  cardsY: number;
  cardH: number;
  barY: number;
  barH: number;
  ansY: number;
}

function geo(env: SimEnv): Geo {
  const compact = env.h < 200;
  const pad = compact ? 6 : 12;
  const gap = compact ? 8 : 12;
  const W = (env.w - pad * 2 - gap) / 2;
  const top = compact ? 20 : 46;
  const bottom = env.h - (compact ? 16 : 24);
  const srcY = top + (compact ? 18 : 24);
  const srcH = compact ? 14 : 18;
  return {
    compact,
    qY: compact ? 12 : 33,
    top,
    bottom,
    W,
    xs: [pad, pad + W + gap],
    srcY,
    srcH,
    pillW: (W - 16 - 10) / 3,
    probeY: srcY + srcH + (compact ? 13 : 16),
    cardsY: srcY + srcH + 24,
    cardH: 16,
    barY: bottom - (compact ? 22 : 34),
    barH: compact ? 6 : 8,
    ansY: bottom - (compact ? 6 : 10),
  };
}

/**
 * The same clinical question sent two ways. Query-all lights every source and pours
 * evidence into the token budget. The planner lights only the sources the classifier picks,
 * probes them, ranks candidate plans by cost and runs the cheapest, falling back to a wider
 * plan when the evidence check fails.
 */
export function clinicalrag(): Sim {
  let qi = 0;
  let t = 0;
  let committed = [0, 0];
  let particles: Particle[] = [];
  let spawn = [0, 0];
  let rand = mulberry32(11);

  const q = () => QUESTIONS[qi];

  const tokens = (side: 0 | 1, at: number) => {
    const x = q();
    if (side === 0) return x.all * ease((at - T.fillAll0) / (T.fillAll1 - T.fillAll0));
    return x.plan * ease((at - T.run) / (T.fill1 - T.run)) + (x.extra ?? 0) * ease((at - T.wide) / (T.fill2 - T.wide));
  };

  const answerAt = () => (q().fallback ? T.fill2 + 0.2 : T.fill1 + 0.5);

  /** Sources lit in a lane at this moment. The fallback widens the planner's set. */
  const litSources = (side: 0 | 1, at: number): Src[] => {
    if (at < T.light) return [];
    if (side === 0) return [0, 1, 2];
    const x = q();
    if (x.fallback && at >= T.wide) return [0, 1, 2];
    return x.need;
  };

  /** Which plan runs: the cheapest, or the widest after a failed evidence check. */
  const chosen = (at: number) => (q().fallback && at >= T.wide ? q().plans.length - 1 : 0);

  const pill = (g: Geo, side: 0 | 1, i: number) => ({
    x: g.xs[side] + 8 + i * (g.pillW + 5),
    y: g.srcY,
  });

  const pouring = (side: 0 | 1, at: number) => {
    if (side === 0) return at >= T.fillAll0 && at < T.fillAll1 - 0.3;
    return (at >= T.run && at < T.fill1 - 0.3) || (Boolean(q().fallback) && at >= T.wide && at < T.fill2 - 0.3);
  };

  return {
    reset() {
      qi = 0;
      t = 0;
      committed = [0, 0];
      particles = [];
      spawn = [0, 0];
      rand = mulberry32(11);
    },
    step(dt, env) {
      const g = geo(env);
      t += dt;
      if (t >= T.end) {
        committed[0] += q().all;
        committed[1] += q().plan + (q().extra ?? 0);
        t = 0;
        qi = (qi + 1) % QUESTIONS.length;
        particles = [];
      }
      for (const side of [0, 1] as const) {
        if (!pouring(side, t)) continue;
        spawn[side] += dt;
        const every = side === 0 ? 0.045 : 0.16;
        while (spawn[side] > every) {
          spawn[side] -= every;
          const lit = litSources(side, t);
          const s = lit[Math.floor(rand() * lit.length)];
          const p = pill(g, side, s);
          particles.push({
            x0: p.x + rand() * g.pillW,
            y0: p.y + g.srcH,
            side,
            t: 0,
            color: side === 0 ? env.pal.warn : env.lane,
          });
        }
      }
      for (const p of particles) p.t += dt / 0.55;
      particles = particles.filter((p) => p.t < 1);
    },
    draw(c, env) {
      const g = geo(env);
      const { pal } = env;
      const x = q();
      const family = env.mono.replace(/^\S+ \S+ /, "");
      const small = `${g.compact ? 500 : 600} ${g.compact ? 9.5 : 10.5}px ${family}`;
      const body = `${g.compact ? 500 : 600} ${g.compact ? 10 : 11}px ${family}`;
      const fade = t > T.out ? 1 - (t - T.out) / (T.end - T.out) : Math.min(1, t / 0.35);
      const laneH = g.bottom - g.top;
      const right = (s: string, px: number, py: number) => {
        c.textAlign = "right";
        c.fillText(s, px, py);
        c.textAlign = "left";
      };
      const fit = (s: string, max: number) => {
        if (c.measureText(s).width <= max) return s;
        let out = s;
        while (out.length > 1 && c.measureText(`${out}…`).width > max) out = out.slice(0, -1);
        return `${out}…`;
      };

      // The question both lanes receive.
      if (!g.compact) label(c, env, "planner vs query-all", 12, 13);
      c.globalAlpha = fade;
      c.font = env.monoSmall;
      const qText = fit(g.compact ? x.text : `${x.cls} · ${x.text}`, env.w - (g.compact ? 12 : 40));
      label(c, env, qText, g.compact ? 6 : env.w / 2, g.qY, g.compact ? "left" : "center");
      c.globalAlpha = 1;

      for (const side of [0, 1] as const) {
        const lx = g.xs[side];
        const color = side === 0 ? pal.warn : env.lane;

        c.strokeStyle = "rgba(255, 255, 255, 0.16)";
        c.lineWidth = 1;
        roundRect(c, lx, g.top, g.W, laneH, 8);
        c.stroke();

        c.font = body;
        c.textBaseline = "alphabetic";
        c.textAlign = "left";
        c.fillStyle = color;
        c.fillText(side === 0 ? "query-all" : "planner", lx + 8, g.top + (g.compact ? 11 : 15));
        if (!g.compact && g.W > 200) {
          c.font = small;
          c.fillStyle = pal.muted;
          right(side === 0 ? "every source, every time" : "LLM-free, ~4 ms", lx + g.W - 8, g.top + 15);
        }

        c.globalAlpha = fade;

        // Sources.
        const lit = litSources(side, t);
        c.font = small;
        for (let i = 0; i < 3; i++) {
          const p = pill(g, side, i);
          const on = lit.includes(i as Src);
          roundRect(c, p.x, p.y, g.pillW, g.srcH, 4);
          c.fillStyle = on ? rgba(color, 0.22) : "rgba(255, 255, 255, 0.03)";
          c.fill();
          c.strokeStyle = on ? color : "rgba(255, 255, 255, 0.14)";
          c.lineWidth = on ? 1.4 : 1;
          c.stroke();
          c.fillStyle = on ? pal.text : pal.muted;
          c.textAlign = "center";
          const name = g.pillW > 62 ? SRC_LONG[i] : SRC_SHORT[i];
          c.fillText(name, p.x + g.pillW / 2, p.y + g.srcH / 2 + (g.compact ? 3.5 : 4));
          c.textAlign = "left";
        }

        // What happens between the sources and the budget.
        c.font = small;
        if (side === 0) {
          if (!g.compact && t >= T.light) {
            c.fillStyle = pal.muted;
            c.fillText(fit("no planning: everything goes in", g.W - 16), lx + 8, g.probeY);
          }
        } else if (g.compact) {
          if (t >= T.run) {
            c.fillStyle = env.lane;
            c.fillText(fit(`runs ${x.plans[chosen(t)][0]}`, g.W - 16), lx + 8, g.probeY);
          }
        } else {
          if (t >= T.probe0) {
            const k = ease((t - T.probe0) / (T.probe1 - T.probe0));
            c.fillStyle = pal.muted;
            const readout = x.probes ? `probes ${countUp(x.probes, k)}` : "probes skipped: one order";
            c.fillText(fit(readout, g.W - 16), lx + 8, g.probeY);
          }
          const run = chosen(t);
          x.plans.forEach(([name, cost], j) => {
            const at = T.plans0 + j * 0.22;
            if (t < at) return;
            const a = Math.min(1, (t - at) / 0.2);
            const cy = g.cardsY + j * (g.cardH + 4);
            if (cy + g.cardH > g.barY - 16) return;
            const failed = Boolean(x.fallback) && j === 0 && t >= T.check;
            const running = t >= T.run && j === run && !(failed && j === run);
            c.globalAlpha = fade * a;
            roundRect(c, lx + 8, cy, g.W - 16, g.cardH, 4);
            c.fillStyle = running ? rgba(env.lane, 0.2) : "rgba(255, 255, 255, 0.04)";
            c.fill();
            c.strokeStyle = failed ? pal.bad : running ? env.lane : "rgba(255, 255, 255, 0.16)";
            c.lineWidth = running || failed ? 1.4 : 1;
            c.stroke();
            c.fillStyle = failed ? pal.bad : running ? pal.text : pal.muted;
            const tag = failed ? "weak evidence" : `cost ${cost.toFixed(1)}`;
            const tagW = c.measureText(tag).width;
            c.fillText(fit(`${running ? "▶ " : ""}${j + 1}. ${name}`, g.W - 32 - tagW), lx + 14, cy + 11.5);
            right(tag, lx + g.W - 14, cy + 11.5);
            c.globalAlpha = fade;
          });
        }

        // Token budget.
        const used = tokens(side, t);
        const barX = lx + 8;
        const barW = g.W - 16;
        roundRect(c, barX, g.barY, barW, g.barH, 3);
        c.fillStyle = "rgba(255, 255, 255, 0.08)";
        c.fill();
        if (used > 0) {
          roundRect(c, barX, g.barY, Math.max(g.barH, (barW * used) / BUDGET), g.barH, 3);
          c.fillStyle = color;
          c.fill();
        }
        c.font = small;
        c.fillStyle = pal.muted;
        right(`${fmt(used)} / ${fmt(BUDGET)}${g.compact ? "" : " tokens"}`, lx + g.W - 8, g.barY - 5);

        // Answer.
        const ans = answerAt();
        if (t >= ans) {
          const ok = side === 1 || x.allRight;
          c.globalAlpha = fade * Math.min(1, (t - ans) / 0.25);
          c.font = body;
          c.fillStyle = ok ? pal.good : pal.bad;
          c.fillText(ok ? "answer ✓ right" : "answer ✗ wrong", lx + 8, g.ansY);
          if (side === 1 && x.fallback && !g.compact && g.W > 190) {
            c.font = small;
            c.fillStyle = pal.muted;
            right("after fallback", lx + g.W - 8, g.ansY);
          }
        }
        c.globalAlpha = 1;
      }

      // Evidence on its way to the budget.
      for (const p of particles) {
        const lx = g.xs[p.side];
        const used = tokens(p.side, t);
        const tx = lx + 8 + Math.min(g.W - 22, ((g.W - 16) * used) / BUDGET);
        const ty = g.barY;
        const e = ease(p.t);
        c.globalAlpha = fade * (1 - p.t * 0.4);
        c.fillStyle = p.color;
        c.fillRect(p.x0 + (tx - p.x0) * e - 2.5, p.y0 + (ty - p.y0) * e - 2, 5, 4);
      }
      c.globalAlpha = 1;

      // Running totals.
      const all = committed[0] + tokens(0, t);
      const planned = committed[1] + tokens(1, t);
      c.font = env.monoSmall;
      const long = [`tokens: query-all ${fmt(all)} · planner ${fmt(planned)}`, "planning: 4 ms vs 219 ms (LLM router)"];
      const short = [`tokens ${fmt(all)} vs ${fmt(planned)}`, "plan 4 vs 219 ms"];
      const room = (pair: string[]) => c.measureText(pair[0]).width + c.measureText(pair[1]).width + 48 < env.w;
      const pair = room(long) ? long : short;
      const by = env.h - (g.compact ? 3 : 7);
      if (room(pair)) {
        label(c, env, pair[0], g.compact ? 6 : 12, by);
        label(c, env, pair[1], env.w - (g.compact ? 6 : 12), by, "right", pal.good);
      } else {
        label(c, env, pair[0], g.compact ? 6 : 12, by);
      }
    },
  };
}
