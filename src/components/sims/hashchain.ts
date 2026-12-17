import { label, mulberry32, rgba, roundRect, type Sim, type SimEnv } from "./types";

type Action = "APPROVE" | "REJECT";

interface Entry {
  seq: number;
  action: Action;
  prev: string;
  hash: string;
  /** Set when the entry has been tampered with: the action it was changed to. */
  edited?: Action;
  /** 0 to 1 as the entry settles in. */
  age: number;
}

interface Req {
  action: Action;
  x: number;
  y: number;
  /** Seconds spent in the lock, once it holds this request. */
  held: number;
}

const GENESIS = "000000";

/** A short, stable stand-in for SHA-256: FNV-1a over the entry's fields and the previous hash. */
function shortHash(seq: number, action: Action, prev: string): string {
  const s = `${seq}|${action}|${prev}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 6);
}

/** Seconds into each cycle. Two approvals arrive together at 2.3. */
const ARRIVALS = [0.3, 1.2, 2.3, 2.3, 3.4];
const T = {
  verify1: 4.7,
  sweep1: 1.3,
  greenOff: 6.5,
  tamper: 6.6,
  flicker: 0.9,
  verify2: 7.6,
  sweep2: 1.7,
  fade: 11.2,
  end: 11.7,
};
/** How long the lock holds one request while its entry is hashed and appended. */
const HOLD = 0.45;

const clamp = (v: number) => Math.max(0, Math.min(1, v));

interface Geo {
  compact: boolean;
  pad: number;
  chainRight: number;
  lockX: number;
  bw: number;
  bh: number;
  gap: number;
  vis: number;
  cy: number;
}

function geo(env: SimEnv): Geo {
  const compact = env.h < 200;
  const pad = compact ? 8 : 14;
  const lockZone = compact ? 40 : 72;
  const gap = compact ? 14 : 24;
  const chainRight = env.w - pad - lockZone;
  const room = chainRight - pad;
  let bw = compact ? 62 : 100;
  let vis = Math.floor((room + gap) / (bw + gap));
  if (vis < 3) {
    bw = Math.max(46, (room - gap * 2) / 3);
    vis = Math.max(2, Math.floor((room + gap) / (bw + gap)));
  }
  return {
    compact,
    pad,
    chainRight,
    lockX: chainRight + lockZone / 2 + (compact ? 2 : 4),
    bw,
    bh: compact ? 46 : 64,
    gap,
    vis,
    cy: compact ? env.h * 0.57 : env.h * 0.55,
  };
}

/**
 * The verification ledger. Mentor decisions arrive, pass one at a time through the
 * advisory lock and append to a single hash chain. Then one older entry is edited and
 * the verifier sweeps the chain, pointing at the entry that no longer matches.
 */
export function hashchain(): Sim {
  let entries: Entry[] = [];
  let reqs: Req[] = [];
  let holding: Req | null = null;
  let t = 0;
  let next = 0;
  let shift = 0;
  let target = -1;
  let result: "valid" | number | null = null;
  let rand = mulberry32(11);

  const append = (action: Action) => {
    const last = entries[entries.length - 1];
    const seq = (last?.seq ?? 0) + 1;
    const prev = last?.hash ?? GENESIS;
    entries.push({ seq, action, prev, hash: shortHash(seq, action, prev), age: 0 });
    if (entries.length > 40) entries.shift();
  };

  const pick = (): Action => (rand() < 0.22 ? "REJECT" : "APPROVE");

  const seed = (env: SimEnv) => {
    entries = [];
    const g = geo(env);
    const n = Math.max(2, g.vis - 1);
    for (let i = 0; i < n; i++) append(i === 1 ? "REJECT" : "APPROVE");
    for (const e of entries) e.age = 1;
  };

  /** Where the queue's k-th request waits, above the lock. */
  const slot = (g: Geo, k: number) => ({ x: g.lockX, y: g.cy - (g.compact ? 18 : 30) - k * (g.compact ? 11 : 15) });

  /** Progress of the sweep running now, or finished, in this cycle. */
  const sweep = () => {
    if (t >= T.verify2) return { kind: "broken" as const, p: clamp((t - T.verify2) / T.sweep2) };
    if (t >= T.verify1 && t < T.greenOff) return { kind: "valid" as const, p: clamp((t - T.verify1) / T.sweep1) };
    return null;
  };

  return {
    reset(env) {
      rand = mulberry32(11);
      reqs = [];
      holding = null;
      t = 0;
      next = 0;
      shift = 0;
      target = -1;
      result = null;
      seed(env);
    },
    step(dt, env) {
      const g = geo(env);
      t += dt;

      // New decisions arrive from above and fall toward the lock.
      while (next < ARRIVALS.length && t >= ARRIVALS[next]) {
        reqs.push({ action: pick(), x: g.lockX + (rand() - 0.5) * 60, y: -12, held: 0 });
        next += 1;
      }
      reqs.forEach((r, k) => {
        const s = slot(g, k);
        const ease = Math.min(1, dt * 7);
        r.x += (s.x - r.x) * ease;
        r.y += (s.y - r.y) * ease;
      });

      // One at a time through the lock.
      if (!holding && reqs.length > 0) {
        const head = reqs[0];
        const s = slot(g, 0);
        if (Math.abs(head.y - s.y) < 2 && Math.abs(head.x - s.x) < 2) {
          holding = head;
          reqs.shift();
        }
      }
      if (holding) {
        holding.held += dt;
        holding.x += (g.lockX - holding.x) * Math.min(1, dt * 10);
        holding.y += (g.cy - holding.y) * Math.min(1, dt * 10);
        if (holding.held >= HOLD) {
          append(holding.action);
          shift += g.bw + g.gap;
          holding = null;
        }
      }
      shift *= Math.exp(-dt * 9);
      if (shift < 0.3) shift = 0;
      for (const e of entries) e.age = Math.min(1, e.age + dt / 0.35);

      // The first sweep finds a valid chain.
      if (t >= T.verify1 + T.sweep1 && result === null) result = "valid";

      // Then an older entry is edited behind the app's back.
      if (t >= T.tamper && target < 0) {
        const vis = Math.min(g.vis, entries.length);
        target = entries.length - vis + (vis >= 3 ? 1 : 0);
        const e = entries[target];
        e.edited = e.action === "APPROVE" ? "REJECT" : "APPROVE";
      }
      if (t >= T.verify2 + T.sweep2 && target >= 0 && result !== entries[target].seq) result = entries[target].seq;

      if (t >= T.end) this.reset(env);
    },
    draw(c, env) {
      const g = geo(env);
      const { pal } = env;
      const family = env.mono.replace(/^\S+ \S+ /, "");
      const fSmall = `500 ${g.compact ? 8.5 : 10}px ${family}`;
      const fMain = `600 ${g.compact ? 9.5 : 11.5}px ${family}`;
      const fade = t > T.fade ? 1 - clamp((t - T.fade) / (T.end - T.fade)) : 1;
      const sw = sweep();
      const scanFrom = g.pad - 12;
      const scanTo = g.chainRight + 6;
      const scanX = sw ? scanFrom + (scanTo - scanFrom) * sw.p : -1;
      const flickering = target >= 0 && t < T.tamper + T.flicker;
      const x0 = (i: number) => g.chainRight - g.bw - (entries.length - 1 - i) * (g.bw + g.gap) + shift;
      const top = g.cy - g.bh / 2;
      const checked = (i: number) => sw !== null && scanX > x0(i) + g.bw / 2;

      /** What the verifier has said about an entry so far. */
      const state = (i: number): "none" | "ok" | "bad" | "after" => {
        if (!sw || !checked(i)) return "none";
        if (sw.kind === "valid") return "ok";
        if (i < target) return "ok";
        return i === target ? "bad" : "after";
      };

      c.save();
      c.globalAlpha = fade;
      c.beginPath();
      c.rect(0, 0, g.chainRight + 3, env.h);
      c.clip();

      const first = Math.max(0, entries.length - g.vis - 2);
      // Links first, so the blocks sit on top of them. Each points back to the entry before.
      for (let i = Math.max(1, first); i < entries.length; i++) {
        const xr = x0(i - 1) + g.bw;
        const xl = x0(i);
        if (xl < -g.bw) continue;
        const ly = g.cy + (g.compact ? 6 : 10);
        const broken = sw?.kind === "broken" && i - 1 >= target && checked(i);
        c.strokeStyle = broken ? pal.bad : rgba(env.lane, 0.85);
        c.lineWidth = broken ? 1.8 : 1.5;
        c.beginPath();
        if (broken) {
          const m = (xl + xr) / 2;
          c.moveTo(xl, ly);
          c.lineTo(m + 3, ly);
          c.moveTo(m - 3, ly);
          c.lineTo(xr + 1, ly);
        } else {
          c.moveTo(xl, ly);
          c.lineTo(xr + 1, ly);
        }
        c.moveTo(xr + 6, ly - 4);
        c.lineTo(xr + 1, ly);
        c.lineTo(xr + 6, ly + 4);
        c.stroke();
      }

      for (let i = first; i < entries.length; i++) {
        const e = entries[i];
        const x = x0(i);
        if (x > g.chainRight + 2 || x + g.bw < 0) continue;
        const st = state(i);
        const isTarget = i === target;
        const edgeFade = x < g.pad ? clamp((x + g.bw - g.pad) / g.bw) : 1;
        c.globalAlpha = fade * edgeFade * (0.35 + 0.65 * e.age);

        // A tampered entry flickers between its old and new content, then keeps the new.
        const showEdit = Boolean(e.edited) && (!flickering || Math.floor(t / 0.09) % 2 === 0);
        const action = showEdit ? e.edited! : e.action;
        const hash = showEdit ? shortHash(e.seq, e.edited!, e.prev) : e.hash;

        roundRect(c, x, top, g.bw, g.bh, 6);
        c.fillStyle =
          st === "ok" ? rgba(pal.good, 0.14)
          : st === "bad" ? rgba(pal.bad, 0.16 + 0.12 * Math.sin(t * 14))
          : isTarget && t >= T.tamper ? rgba(pal.warn, 0.14)
          : pal.surface;
        c.fill();
        c.strokeStyle =
          st === "ok" ? pal.good
          : st === "bad" || st === "after" ? pal.bad
          : isTarget && t >= T.tamper ? pal.warn
          : rgba(env.lane, 0.9);
        c.lineWidth = st === "bad" ? 2.4 : 1.3;
        c.stroke();

        c.textBaseline = "alphabetic";
        const tx = x + (g.compact ? 6 : 8);
        if (g.compact) {
          c.font = fSmall;
          c.textAlign = "left";
          c.fillStyle = pal.muted;
          c.fillText(`#${e.seq}`, tx, top + 13);
          c.font = fMain;
          c.fillStyle = action === "APPROVE" ? env.lane : pal.warn;
          c.fillText(action, tx, top + 26);
          c.font = fSmall;
          c.fillStyle = st === "bad" ? pal.bad : pal.text;
          c.fillText(hash, tx, top + 39);
        } else {
          c.font = fSmall;
          c.textAlign = "left";
          c.fillStyle = pal.muted;
          c.fillText(`#${e.seq}`, tx, top + 16);
          c.textAlign = "right";
          c.fillStyle = action === "APPROVE" ? env.lane : pal.warn;
          c.fillText(action, x + g.bw - 8, top + 16);
          c.textAlign = "left";
          c.font = fMain;
          c.fillStyle = st === "bad" ? pal.bad : pal.text;
          c.fillText(hash, tx, top + 36);
          c.font = fSmall;
          c.fillStyle = pal.muted;
          c.fillText(`prev ${e.prev}`, tx, top + 53);
        }
      }
      c.restore();

      // Tags above the tampered entry: "edited" while it changes, then the verifier's verdict.
      if (target >= 0 && target < entries.length) {
        const x = x0(target);
        const st = state(target);
        const text = st === "bad" ? `chain_seq ${entries[target].seq}` : st === "none" ? "edited" : "";
        if (text) {
          c.save();
          c.globalAlpha = fade;
          c.font = fSmall;
          const tw = c.measureText(text).width + 10;
          const cx = Math.max(tw / 2 + 2, Math.min(g.chainRight - tw / 2, x + g.bw / 2));
          const ty = top - (g.compact ? 7 : 10);
          roundRect(c, cx - tw / 2, ty - 11, tw, 14, 3);
          c.fillStyle = st === "bad" ? pal.bad : pal.warn;
          c.fill();
          c.fillStyle = "#0b1430";
          c.textAlign = "center";
          c.fillText(text, cx, ty);
          c.restore();
        }
      }

      // The verifier's scan line.
      if (sw && sw.p > 0 && sw.p < 1) {
        const passed = sw.kind === "broken" && target >= 0 && scanX > x0(target) + g.bw / 2;
        const col = passed ? pal.bad : pal.good;
        const grad = c.createLinearGradient(scanX - 40, 0, scanX, 0);
        grad.addColorStop(0, rgba(col, 0));
        grad.addColorStop(1, rgba(col, 0.22));
        c.fillStyle = grad;
        c.fillRect(scanX - 40, top - 8, 40, g.bh + 16);
        c.strokeStyle = col;
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(scanX, top - 8);
        c.lineTo(scanX, top + g.bh + 8);
        c.stroke();
      }

      // The advisory lock, with any decisions waiting their turn.
      const locked = holding !== null;
      const lc = locked ? env.lane : pal.muted;
      const s = g.compact ? 0.8 : 1;
      c.save();
      c.translate(g.lockX, g.cy);
      c.scale(s, s);
      c.strokeStyle = lc;
      c.lineWidth = 2;
      c.beginPath();
      const lift = locked ? 0 : 4;
      c.moveTo(-5, -3);
      c.lineTo(-5, -8 - lift);
      c.arc(0, -8 - lift, 5, Math.PI, 0);
      c.lineTo(5, locked ? -3 : -6 - lift);
      c.stroke();
      roundRect(c, -8, -3, 16, 12, 2.5);
      c.fillStyle = locked ? env.lane : "rgba(255, 255, 255, 0.06)";
      c.fill();
      c.stroke();
      c.restore();
      if (!g.compact) {
        c.font = fSmall;
        c.textAlign = "center";
        c.fillStyle = pal.muted;
        c.fillText("lock", g.lockX, g.cy + 24);
      }

      const tw = g.compact ? 14 : 20;
      const th = g.compact ? 7 : 9;
      const drawReq = (r: Req, scale = 1) => {
        roundRect(c, r.x - (tw * scale) / 2, r.y - (th * scale) / 2, tw * scale, th * scale, 2);
        c.fillStyle = r.action === "APPROVE" ? env.lane : pal.warn;
        c.fill();
      };
      for (const r of reqs) drawReq(r);
      if (holding) drawReq(holding, 1 - 0.5 * clamp(holding.held / HOLD));
      if (!g.compact && holding && reqs.length > 0) {
        const r = reqs[0];
        c.font = fSmall;
        c.textAlign = "center";
        c.fillStyle = pal.muted;
        c.fillText("queued", r.x, r.y - th / 2 - 5);
      }
      c.textAlign = "left";

      // Header and running counters.
      const n = entries[entries.length - 1]?.seq ?? 0;
      const sweeping = sw !== null && sw.p > 0 && sw.p < 1;
      c.font = env.monoSmall;
      label(c, env, "verification ledger", g.compact ? 6 : 12, 13);
      if (sweeping && !g.compact) label(c, env, "verify_ledger_chain()", env.w - 12, 13, "right");

      const verdict = result === null ? "—" : result === "valid" ? "valid" : `broken at chain_seq ${result}`;
      const verdictShort = result === null ? "—" : result === "valid" ? "valid" : `broken @ ${result}`;
      const color = result === null ? undefined : result === "valid" ? pal.good : pal.bad;
      const long = [`entries in chain: ${n} · forks: 0`, `last verify: ${verdict}`];
      const short = [`${n} entries · forks: 0`, `verify: ${verdictShort}`];
      const room = (pair: string[]) => c.measureText(pair[0]).width + c.measureText(pair[1]).width + (env.chips ? 48 : 30) < env.w;
      const pair = room(long) ? long : short;
      const by = env.h - (g.compact ? 4 : 8);
      const left = g.compact ? 6 : 12;
      if (room(pair)) {
        label(c, env, pair[0], left, by);
        label(c, env, pair[1], env.w - left, by, "right", color);
      } else {
        label(c, env, `${n} entries · 0 forks`, left, by - (env.chips ? 19 : 13));
        label(c, env, short[1], left, by, "left", color);
      }
    },
  };
}
