import { label, mulberry32, rgba, roundRect, type Sim, type SimEnv } from "./types";

type Mode = "single" | "batch";

interface Req {
  id: number;
  hue: number;
  prompt: number;
  out: number;
  arrived: number;
  /** Tokens generated so far. */
  done: number;
  /** When the first token came out. */
  first?: number;
  /** When it finished, to show the freed blocks briefly. */
  finished?: number;
}

const SLOTS = 8;
/** Seconds per decode step: one token for every request in the batch. */
const TICK_SINGLE = 0.12;
const TICK_BATCH = 0.14;
/** How long a new request may wait for others to share its batch. */
const WINDOW = 0.1;
const SWITCH_EVERY = 9;
const QUEUE_MAX = 16;
const HUES = [190, 150, 42, 275, 18, 330, 100, 220, 0, 60];
/** Shown tokens per second per simulated token per second. */
const RATE_SCALE = 12;

/**
 * Requests with different prompt lengths queue on the left. One at a time, the GPU works on a
 * single request and sits mostly idle while the queue grows. With dynamic batching, requests
 * share each decode step. Every request keeps a stack of KV cache blocks: its prompt once, then
 * one block per generated token, freed when it finishes so a waiting request can join.
 */
export function batching(): Sim {
  let mode: Mode = "single";
  let pinned = false;
  let modeT = 0;
  let t = 0;
  let rand = mulberry32(11);
  let nextId = 0;
  let arriveIn = 0.2;
  let queue: Req[] = [];
  let active: (Req | null)[] = [];
  let tickT = 0;
  let flying: { slot: number; hue: number; at: number }[] = [];
  const stats: Record<Mode, { tokens: number; time: number; ttft: number[] }> = {
    single: { tokens: 0, time: 0, ttft: [] },
    batch: { tokens: 0, time: 0, ttft: [] },
  };

  const fresh = () => {
    queue = [];
    active = Array.from({ length: SLOTS }, () => null);
    tickT = 0;
    flying = [];
  };
  const setMode = (m: Mode) => {
    mode = m;
    modeT = 0;
    fresh();
  };
  const newReq = (): Req => ({
    id: nextId++,
    hue: HUES[nextId % HUES.length],
    prompt: 3 + Math.floor(rand() * 7),
    out: 6 + Math.floor(rand() * 9),
    arrived: t,
    done: 0,
  });

  // Where the mode pills sit, for clicks.
  const pills = (env: SimEnv) => {
    const w1 = 104;
    const w2 = 122;
    const y = 3;
    const x2 = env.w - 12 - w2;
    const x1 = x2 - 6 - w1;
    return [
      { mode: "single" as Mode, text: "one at a time", x: x1, y, w: w1, h: 18 },
      { mode: "batch" as Mode, text: "dynamic batching", x: x2, y, w: w2, h: 18 },
    ];
  };
  const pillAt = (x: number, y: number, env: SimEnv) =>
    env.h < 200 ? undefined : pills(env).find((p) => x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h);

  const p99 = (xs: number[]) => {
    if (xs.length === 0) return null;
    const s = [...xs].sort((a, b) => a - b);
    return s[Math.min(s.length - 1, Math.floor(s.length * 0.99))];
  };

  return {
    reset() {
      mode = "single";
      pinned = false;
      modeT = 0;
      t = 0;
      rand = mulberry32(11);
      nextId = 0;
      arriveIn = 0.2;
      stats.single = { tokens: 0, time: 0, ttft: [] };
      stats.batch = { tokens: 0, time: 0, ttft: [] };
      fresh();
    },
    hit(x, y, env) {
      return !!pillAt(x, y, env);
    },
    click(x, y, env) {
      const p = pillAt(x, y, env);
      if (!p) return;
      pinned = true;
      if (p.mode !== mode) setMode(p.mode);
    },
    step(dt) {
      t += dt;
      modeT += dt;
      stats[mode].time += dt;
      if (!pinned && modeT > SWITCH_EVERY) setMode(mode === "single" ? "batch" : "single");

      arriveIn -= dt;
      if (arriveIn <= 0) {
        if (queue.length < QUEUE_MAX) queue.push(newReq());
        arriveIn = 0.1 + rand() * 0.12;
      }

      // Clear finished rows after a moment, freeing their blocks.
      active = active.map((r): Req | null => (r && r.finished !== undefined && t - r.finished > 0.35 ? null : r));

      // Admit waiting requests into free slots.
      const busy = active.filter((r) => r && r.finished === undefined).length;
      if (mode === "single") {
        if (busy === 0 && !active.some((r) => r !== null) && queue.length) active[0] = queue.shift()!;
      } else if (queue.length && (busy === 0 ? t - queue[0].arrived >= WINDOW : true)) {
        for (let i = 0; i < SLOTS && queue.length; i++) if (!active[i]) active[i] = queue.shift()!;
      }

      // One decode step: every request in the batch gets one token.
      tickT += dt;
      const tick = mode === "single" ? TICK_SINGLE : TICK_BATCH;
      while (tickT >= tick) {
        tickT -= tick;
        active.forEach((r, slot) => {
          if (!r || r.finished !== undefined) return;
          r.done += 1;
          stats[mode].tokens += 1;
          flying.push({ slot, hue: r.hue, at: t });
          if (r.first === undefined) {
            r.first = t;
            const s = stats[mode].ttft;
            s.push(t - r.arrived);
            if (s.length > 60) s.shift();
          }
          if (r.done >= r.out) r.finished = t;
        });
      }
      flying = flying.filter((f) => t - f.at < 0.5);
    },
    draw(c, env) {
      const { pal } = env;
      const compact = env.h < 200;
      const dark = pal.text === "#e6edf7";
      const family = env.mono.replace(/^\S+ \S+ /, "");
      const font = (size: number, weight = 600) => `${weight} ${size}px ${family}`;
      const color = (hue: number, a = 1) => `hsla(${hue}, ${dark ? 75 : 70}%, ${dark ? 64 : 42}%, ${a})`;
      const pad = compact ? 6 : 12;
      c.textBaseline = "alphabetic";

      if (!compact) {
        label(c, env, "batching and the KV cache", pad, 13);
        for (const p of pills(env)) {
          const on = p.mode === mode;
          roundRect(c, p.x, p.y, p.w, p.h, 9);
          c.fillStyle = on ? env.lane : "rgba(255, 255, 255, 0.06)";
          c.fill();
          c.strokeStyle = on ? env.lane : "rgba(255, 255, 255, 0.3)";
          c.lineWidth = 1;
          c.stroke();
          c.font = font(10, 600);
          c.textAlign = "center";
          c.fillStyle = on ? (dark ? "#0b1220" : "#ffffff") : pal.text;
          c.fillText(p.text, p.x + p.w / 2, p.y + 12.5);
        }
      }

      const top = compact ? 16 : 40;
      const bottom = env.h - (compact ? 22 : 46);
      const rowH = Math.min(22, (bottom - top) / SLOTS);
      const block = compact ? 4 : 7;
      const gapB = compact ? 1 : 2;
      const qx = pad;
      const qw = compact ? env.w * 0.2 : env.w * 0.17;
      const gx = qx + qw + (compact ? 8 : 18);
      const gw = (compact ? env.w * 0.6 : env.w * 0.62) - (gx - pad);
      const ox = gx + gw + (compact ? 6 : 12);
      const ow = env.w - pad - ox;

      // Headings.
      c.font = font(compact ? 7.5 : 10, 600);
      c.textAlign = "left";
      c.fillStyle = pal.muted;
      c.fillText(`queue ${queue.length}`, qx, top - (compact ? 4 : 8));
      c.fillText(compact ? "GPU · KV cache" : "GPU · KV cache blocks per request", gx, top - (compact ? 4 : 8));
      c.fillText(compact ? "out" : "tokens out", ox, top - (compact ? 4 : 8));

      // Queue: each waiting request is a bar as long as its prompt.
      const qRows = Math.floor((bottom - top) / rowH);
      queue.slice(0, qRows).forEach((r, i) => {
        const y = top + i * rowH + 2;
        const slide = Math.min(1, (t - r.arrived) / 0.25);
        const len = Math.min(qw, r.prompt * (block + gapB));
        const x = qx - (1 - slide) * 30;
        c.globalAlpha = slide;
        roundRect(c, x, y, len, rowH - 5, 2);
        c.fillStyle = color(r.hue, 0.85);
        c.fill();
        c.globalAlpha = 1;
      });
      if (queue.length > qRows) {
        c.font = font(compact ? 7 : 9, 600);
        c.fillStyle = pal.muted;
        c.fillText(`+${queue.length - qRows}`, qx, bottom + (compact ? 8 : 10));
      }

      // The GPU and its slots.
      roundRect(c, gx - 4, top - 2, gw + 8, bottom - top + 4, 6);
      c.fillStyle = "rgba(255, 255, 255, 0.03)";
      c.fill();
      c.strokeStyle = rgba(env.lane, 0.6);
      c.lineWidth = 1;
      c.stroke();
      const maxBlocks = Math.floor((gw - 4) / (block + gapB));
      active.forEach((r, slot) => {
        const y = top + slot * rowH + 2;
        const h = rowH - 5;
        if (!r) {
          c.strokeStyle = "rgba(255, 255, 255, 0.08)";
          c.setLineDash([2, 3]);
          c.beginPath();
          c.moveTo(gx, y + h / 2);
          c.lineTo(gx + gw, y + h / 2);
          c.stroke();
          c.setLineDash([]);
          return;
        }
        const freeing = r.finished !== undefined ? Math.min(1, (t - r.finished) / 0.35) : 0;
        c.globalAlpha = 1 - freeing;
        // Prompt blocks, computed once, then one block per generated token.
        const total = Math.min(maxBlocks, r.prompt + r.done);
        for (let k = 0; k < total; k++) {
          const x = gx + k * (block + gapB);
          const isPrompt = k < r.prompt;
          c.fillStyle = color(r.hue, isPrompt ? 0.35 : 0.95);
          c.fillRect(x, y, block, h);
        }
        c.globalAlpha = 1;
        if (!compact && r.finished !== undefined) {
          c.font = font(9, 600);
          c.fillStyle = pal.good;
          c.fillText("done · blocks freed", gx + total * (block + gapB) + 6, y + h - 2);
        }
        // Tokens streaming out, one mark per generated token.
        const tok = compact ? 3 : 5;
        const fit = Math.max(0, Math.floor(ow / (tok + 2)));
        c.globalAlpha = 1 - freeing;
        for (let k = 0; k < Math.min(r.done, fit); k++) {
          c.fillStyle = color(r.hue, 0.9);
          c.fillRect(ox + k * (tok + 2), y + h / 2 - tok / 2, tok, tok);
        }
        c.globalAlpha = 1;
      });
      for (const f of flying) {
        const r = active[f.slot];
        if (!r) continue;
        const k = (t - f.at) / 0.5;
        const y = top + f.slot * rowH + 2 + (rowH - 5) / 2;
        const sx = gx + Math.min(maxBlocks, r.prompt + r.done) * (block + gapB);
        const x = sx + (ox + Math.max(0, r.done - 1) * ((compact ? 3 : 5) + 2) - sx) * k;
        c.globalAlpha = 1 - k;
        c.fillStyle = color(f.hue);
        c.fillRect(x, y - 2, compact ? 3 : 4, compact ? 3 : 4);
        c.globalAlpha = 1;
      }

      // Utilization and counters.
      const used = active.filter((r) => r && r.finished === undefined).length;
      const util = used / SLOTS;
      const uy = bottom + (compact ? 6 : 12);
      const ux = gx;
      const uw = gw;
      c.font = font(compact ? 7.5 : 9.5, 600);
      c.fillStyle = pal.muted;
      c.textAlign = "right";
      c.fillText("GPU", ux - 8, uy + (compact ? 4 : 6));
      c.textAlign = "left";
      roundRect(c, ux, uy, uw, compact ? 4 : 7, 3);
      c.fillStyle = "rgba(255, 255, 255, 0.08)";
      c.fill();
      if (util > 0) {
        roundRect(c, ux, uy, Math.max(6, uw * util), compact ? 4 : 7, 3);
        c.fillStyle = util > 0.5 ? pal.good : pal.warn;
        c.fill();
      }
      c.fillStyle = util > 0.5 ? pal.good : pal.warn;
      c.fillText(`${Math.round(util * 100)}%`, ux + uw + 8, uy + (compact ? 4 : 6));

      const rate = (m: Mode) => (stats[m].time > 1 ? Math.round((stats[m].tokens / stats[m].time) * RATE_SCALE) : null);
      const fmt = (n: number | null) => (n === null ? "–" : n.toLocaleString("en-US"));
      const ttft = (m: Mode) => {
        const v = p99(stats[m].ttft);
        return v === null ? "–" : v < 1 ? `${Math.round(v * 1000)} ms` : `${v.toFixed(1)} s`;
      };
      const cy = env.h - (compact ? 4 : 10);
      c.font = font(compact ? 7.5 : 10, 600);
      const parts: [string, string][] = compact
        ? [
            [mode === "single" ? "one at a time" : "batching", env.lane],
            [`tok/s ${fmt(rate(mode))} · p99 TTFT ${ttft(mode)}`, pal.text],
          ]
        : [
            ["tokens/s", pal.muted],
            [`one at a time ${fmt(rate("single"))}`, mode === "single" ? env.lane : pal.text],
            [`batching ${fmt(rate("batch"))}`, mode === "batch" ? env.lane : pal.text],
            ["p99 time to first token", pal.muted],
            [`${ttft("single")} vs ${ttft("batch")}`, pal.text],
          ];
      let x = pad;
      for (const [text, col] of parts) {
        c.fillStyle = col;
        c.fillText(text, x, cy);
        x += c.measureText(text).width + 14;
      }
    },
  };
}
