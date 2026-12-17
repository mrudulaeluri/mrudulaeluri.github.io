import { label, mulberry32, rgba, roundRect, type Sim, type SimEnv } from "./types";

interface Req {
  x: number;
  y: number;
  tx: number;
  ty: number;
  t: number;
  seat: number;
}

interface Flash {
  seat: number;
  t: number;
  ok: boolean;
}

/** A seat grid filling up. Requests for a taken seat flash red and are rejected. */
export function seatsafe(): Sim {
  const COLS = 16;
  const ROWS = 8;
  let seats = new Uint8Array(COLS * ROWS);
  let reqs: Req[] = [];
  let flashes: Flash[] = [];
  let ok = 0;
  let rejected = 0;
  let acc = 0;
  let resetTimer = -1;
  let rand = mulberry32(7);
  const hot = [37, 38, 53, 54, 69, 70];
  let gridCache: HTMLCanvasElement | null = null;
  let gridKey = "";

  /** The empty seat outlines never change, so they are drawn once to an offscreen canvas. */
  const emptyGrid = (env: SimEnv): HTMLCanvasElement | null => {
    const key = `${env.w}x${env.h}:${env.pal.line}`;
    if (gridCache && gridKey === key) return gridCache;
    if (typeof document === "undefined") return null;
    const { s, ox, oy } = cell(env);
    const dpr = Math.min(2, (typeof window !== "undefined" && window.devicePixelRatio) || 1);
    const c = document.createElement("canvas");
    c.width = Math.round(env.w * dpr);
    c.height = Math.round(env.h * dpr);
    const g = c.getContext("2d");
    if (!g) return null;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.strokeStyle = env.pal.line;
    g.lineWidth = 1;
    for (let i = 0; i < COLS * ROWS; i++) {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      roundRect(g, ox + col * s + 1.5, oy + row * s + 1.5, s - 3, s - 3, 2);
      g.stroke();
    }
    gridCache = c;
    gridKey = key;
    return c;
  };

  const cell = (env: SimEnv) => {
    const padX = 14;
    // Labels drawn plainly need less room than ones on chips, so the seats can grow into it.
    const top = env.chips ? 16 : 14;
    const bottom = env.chips ? 30 : 19;
    const cw = (env.w - padX * 2) / COLS;
    const ch = (env.h - top - bottom) / ROWS;
    const s = Math.min(cw, ch);
    const ox = (env.w - s * COLS) / 2;
    const oy = top + ((env.h - top - bottom) - s * ROWS) / 2;
    return { s, ox, oy };
  };

  return {
    reset() {
      seats = new Uint8Array(COLS * ROWS);
      reqs = [];
      flashes = [];
      ok = 0;
      rejected = 0;
      acc = 0;
      resetTimer = -1;
      rand = mulberry32(7);
    },
    step(dt, env) {
      const { s, ox, oy } = cell(env);
      acc += dt;
      if (resetTimer >= 0) {
        resetTimer -= dt;
        if (resetTimer < 0) {
          this.reset(env);
        }
      } else {
        while (acc > 0.07) {
          acc -= 0.07;
          const useHot = rand() < 0.4;
          const seat = useHot ? hot[Math.floor(rand() * hot.length)] : Math.floor(rand() * seats.length);
          const col = seat % COLS;
          const row = Math.floor(seat / COLS);
          reqs.push({
            x: ox + rand() * s * COLS,
            y: -6,
            tx: ox + col * s + s / 2,
            ty: oy + row * s + s / 2,
            t: 0,
            seat,
          });
        }
      }
      for (const r of reqs) r.t += dt / 0.4;
      const arrived = reqs.filter((r) => r.t >= 1);
      reqs = reqs.filter((r) => r.t < 1);
      for (const r of arrived) {
        if (seats[r.seat] === 0) {
          seats[r.seat] = 1;
          ok += 1;
          flashes.push({ seat: r.seat, t: 0, ok: true });
        } else {
          rejected += 1;
          flashes.push({ seat: r.seat, t: 0, ok: false });
        }
      }
      for (const f of flashes) f.t += dt / 0.6;
      flashes = flashes.filter((f) => f.t < 1);
      const filled = seats.reduce((a, b) => a + b, 0);
      if (resetTimer < 0 && filled >= seats.length * 0.86) resetTimer = 1.6;
    },
    draw(c, env) {
      const { s, ox, oy } = cell(env);
      const { pal } = env;
      const grid = emptyGrid(env);
      if (grid) c.drawImage(grid, 0, 0, env.w, env.h);
      c.fillStyle = rgba(env.lane, pal.glow ? 0.75 : 0.85);
      for (let i = 0; i < seats.length; i++) {
        if (!seats[i]) continue;
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        roundRect(c, ox + col * s + 1.5, oy + row * s + 1.5, s - 3, s - 3, 2);
        c.fill();
      }
      for (const f of flashes) {
        const col = f.seat % COLS;
        const row = Math.floor(f.seat / COLS);
        const cx = ox + col * s + s / 2;
        const cy = oy + row * s + s / 2;
        const r = (s / 2) * (1 + f.t * (f.ok ? 0.4 : 1.2));
        c.strokeStyle = f.ok ? rgba(env.lane, 1 - f.t) : rgba(pal.bad === "#fb7185" ? "#fb7185" : "#be123c", 1 - f.t);
        c.lineWidth = f.ok ? 1.5 : 2;
        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.stroke();
        if (!f.ok && f.t < 0.5) {
          c.strokeStyle = pal.bad;
          c.lineWidth = 2;
          const k = s * 0.22;
          c.beginPath();
          c.moveTo(cx - k, cy - k);
          c.lineTo(cx + k, cy + k);
          c.moveTo(cx + k, cy - k);
          c.lineTo(cx - k, cy + k);
          c.stroke();
        }
      }
      for (const r of reqs) {
        const e = 1 - Math.pow(1 - r.t, 3);
        const x = r.x + (r.tx - r.x) * e;
        const y = r.y + (r.ty - r.y) * e;
        c.fillStyle = pal.text;
        c.beginPath();
        c.arc(x, y, 1.8, 0, Math.PI * 2);
        c.fill();
      }
      label(c, env, `booked ${ok} · rejected ${rejected}`, 12, env.h - 10);
      label(c, env, "double bookings: 0", env.w - 12, env.h - 10, "right", pal.good);
      label(c, env, "seat grid · 3 shards", 12, 11);
    },
  };
}
