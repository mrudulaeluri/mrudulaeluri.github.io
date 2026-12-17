import { label, mulberry32, rgba, roundRect, type Sim, type SimEnv } from "./types";

interface Order {
  id: number;
  size: number;
  /** One of the market maker's own quotes. */
  mm?: boolean;
  /** When it was just filled, for the flash. */
  hit?: number;
}

interface Msg {
  text: string;
  kind: "A" | "E" | "X" | "U";
  at: number;
}

/** Ticks of one cent: 10100 is $101.00. */
const MID0 = 10100;
const DEPTH = 5;
const LAT_MIN = 40;
const LAT_MAX = 2500;
const BINS = 26;
const FEE = 0.3;

const clamp = (v: number) => Math.max(0, Math.min(1, v));

/**
 * ITCH messages (add, execute, cancel, replace) rebuild a price ladder one order at a time, each
 * level a FIFO queue. Every message is timed into a latency histogram with p50, p99 and p99.9
 * marks, and a market maker keeps a bid and an ask on the book, its fills feeding a P&L line
 * with fees taken out.
 */
export function orderbook(): Sim {
  let t = 0;
  let rand = mulberry32(41);
  let nextId = 0;
  let book = new Map<number, Order[]>();
  let msgs: Msg[] = [];
  let msgIn = 0;
  let lat: number[] = [];
  let hist = new Array(BINS).fill(0);
  let pnl = 0;
  let cash = 0;
  let inv = 0;
  let pnlLine: number[] = [];
  let pnlAcc = 0;
  let fills = 0;

  const bestBid = () => Math.max(...[...book.entries()].filter(([p, q]) => q.length && p < 1e9 && isBid(p)).map(([p]) => p), MID0 - 1);
  const bestAsk = () => Math.min(...[...book.entries()].filter(([p, q]) => q.length && !isBid(p)).map(([p]) => p), MID0 + 1);
  // Bids and asks live on either side of a slowly drifting dividing line.
  let divide = MID0;
  const isBid = (p: number) => p <= divide;
  const level = (p: number) => {
    if (!book.has(p)) book.set(p, []);
    return book.get(p)!;
  };
  const fmt = (p: number) => (p / 100).toFixed(2);

  const sampleLatency = () => {
    const r = rand();
    // Most orders land near 85 ns; a thin tail runs out toward 2 µs.
    const g = (rand() + rand() + rand() - 1.5) * 0.55;
    let v = 85 * Math.exp(g);
    if (r < 0.03) v *= 3 + rand() * 2.5;
    if (r < 0.0025) v *= 3.5 + rand() * 2;
    return Math.max(LAT_MIN, Math.min(LAT_MAX, v));
  };
  const bin = (v: number) => Math.min(BINS - 1, Math.floor((Math.log(v / LAT_MIN) / Math.log(LAT_MAX / LAT_MIN)) * BINS));
  const record = () => {
    const v = sampleLatency();
    lat.push(v);
    if (lat.length > 4000) lat.shift();
    hist[bin(v)] += 1;
  };
  const pct = (q: number) => {
    if (!lat.length) return 0;
    const s = [...lat].sort((a, b) => a - b);
    return s[Math.min(s.length - 1, Math.floor(s.length * q))];
  };

  const log = (kind: Msg["kind"], text: string) => {
    msgs = [{ kind, text, at: t }, ...msgs].slice(0, 14);
    record();
  };

  const quote = () => {
    // The market maker keeps one bid and one ask at the touch.
    const all = [...book.values()].flat();
    if (!all.some((o) => o.mm && isBidOrder(o))) level(bestBid()).push({ id: nextId++, size: 100, mm: true });
    if (!all.some((o) => o.mm && !isBidOrder(o))) level(bestAsk()).push({ id: nextId++, size: 100, mm: true });
  };
  const isBidOrder = (o: Order) => {
    for (const [p, q] of book) if (q.includes(o)) return isBid(p);
    return false;
  };

  const seed = () => {
    book = new Map();
    for (let k = 1; k <= DEPTH; k++) {
      for (let n = 0; n < 2 + Math.floor(rand() * 3); n++) {
        level(MID0 - k + 1).push({ id: nextId++, size: 100 * (1 + Math.floor(rand() * 4)) });
        level(MID0 + k).push({ id: nextId++, size: 100 * (1 + Math.floor(rand() * 4)) });
      }
    }
    divide = MID0;
    quote();
  };

  const event = () => {
    const r = rand();
    const bid = bestBid();
    const ask = bestAsk();
    if (r < 0.5) {
      // Add: a passive order joins the back of its level.
      const buy = rand() < 0.5;
      const p = buy ? bid - Math.floor(rand() * 3) : ask + Math.floor(rand() * 3);
      const size = 100 * (1 + Math.floor(rand() * 4));
      level(p).push({ id: nextId++, size });
      log("A", `A ${buy ? "B" : "S"} ${size} @ ${fmt(p)}`);
    } else if (r < 0.75) {
      // Cancel someone's resting order.
      const levels = [...book.entries()].filter(([, q]) => q.some((o) => !o.mm));
      if (!levels.length) return;
      const [p, q] = levels[Math.floor(rand() * levels.length)];
      const others = q.filter((o) => !o.mm);
      const o = others[Math.floor(rand() * others.length)];
      q.splice(q.indexOf(o), 1);
      log("X", `X #${o.id} @ ${fmt(p)}`);
    } else if (r < 0.95) {
      // Execute: an incoming order eats the best level on the other side, oldest first.
      const buy = rand() < 0.5;
      const p = buy ? ask : bid;
      const q = level(p);
      let want = 100 * (1 + Math.floor(rand() * 5));
      log("E", `E ${buy ? "B" : "S"} ${want} → ${fmt(p)}`);
      while (want > 0 && q.length) {
        const o = q[0];
        const take = Math.min(want, o.size);
        o.size -= take;
        want -= take;
        o.hit = t;
        if (o.mm) {
          // The market maker sold at its ask or bought at its bid.
          const sign = buy ? -1 : 1;
          inv += sign * take;
          cash -= sign * take * (p / 100);
          cash -= FEE * (take / 100);
          fills += 1;
        }
        if (o.size <= 0) q.shift();
      }
      // The touch moved: shift the dividing line if a side emptied.
      if (!q.length) divide += buy ? 1 : -1;
    } else {
      // Replace: cancel and re-add, losing time priority.
      const levels = [...book.entries()].filter(([, q]) => q.some((o) => !o.mm) && q.length > 1);
      if (!levels.length) return;
      const [p, q] = levels[Math.floor(rand() * levels.length)];
      const o = q.find((x) => !x.mm)!;
      q.splice(q.indexOf(o), 1);
      const np = isBid(p) ? Math.min(divide, p + (rand() < 0.5 ? 0 : -1)) : Math.max(divide + 1, p + (rand() < 0.5 ? 0 : 1));
      level(np).push({ id: o.id, size: o.size });
      log("U", `U #${o.id} → ${fmt(np)}`);
    }
    // Keep the book within the window around the touch, and the quotes up.
    for (const [p, q] of book) if (!q.length || Math.abs(p - divide) > DEPTH + 3) book.delete(p);
    quote();
  };

  return {
    reset() {
      t = 0;
      rand = mulberry32(41);
      nextId = 8000;
      msgs = [];
      msgIn = 0;
      lat = [];
      hist = new Array(BINS).fill(0);
      pnl = 0;
      cash = 0;
      inv = 0;
      pnlLine = [];
      pnlAcc = 0;
      fills = 0;
      seed();
      for (let i = 0; i < 400; i++) record();
    },
    step(dt) {
      t += dt;
      msgIn -= dt;
      while (msgIn <= 0) {
        msgIn += 0.11 + rand() * 0.12;
        event();
        // Each message on screen stands for many replayed ones in the histogram.
        for (let i = 0; i < 6; i++) record();
      }
      const mid = (bestBid() + bestAsk()) / 200;
      pnl = cash + inv * mid;
      pnlAcc += dt;
      if (pnlAcc > 0.25) {
        pnlAcc = 0;
        pnlLine = [...pnlLine, pnl].slice(-80);
      }
      // Drift back toward the original prices so the ladder stays in view.
      if (Math.abs(divide - MID0) > 3 && rand() < dt * 0.4) divide += divide > MID0 ? -1 : 1;
    },
    draw(c, env: SimEnv) {
      const { pal } = env;
      const compact = env.h < 200;
      const family = env.mono.replace(/^\S+ \S+ /, "");
      const font = (size: number, weight = 600) => `${weight} ${size}px ${family}`;
      const pad = compact ? 6 : 12;
      c.textBaseline = "alphabetic";
      if (!compact) label(c, env, "order book replay", pad, 13);

      const top = compact ? 12 : 36;
      const stratH = compact ? 16 : 42;
      const bottom = env.h - stratH - (compact ? 4 : 10);
      const feedW = compact ? 0 : env.w * 0.2;
      const lx = pad + feedW + (compact ? 0 : 16);
      const lw = compact ? env.w * 0.46 : env.w * 0.42;
      const hx = lx + lw + (compact ? 10 : 24);
      const hw = env.w - pad - hx;

      // ITCH feed.
      if (!compact) {
        c.font = font(10, 600);
        c.textAlign = "left";
        c.fillStyle = pal.muted;
        c.fillText("ITCH 5.0 messages", pad, top - 8);
        const colors: Record<Msg["kind"], string> = { A: env.lane, E: pal.warn, X: pal.muted, U: pal.text };
        const lh = 15;
        msgs.slice(0, Math.floor((bottom - top) / lh)).forEach((m, i) => {
          c.globalAlpha = Math.max(0.25, 1 - i * 0.06);
          c.font = font(9.5, 600);
          c.fillStyle = colors[m.kind];
          c.fillText(m.text, pad, top + 10 + i * lh);
        });
        c.globalAlpha = 1;
      }

      // Price ladder: asks above, bids below.
      const bid = bestBid();
      const ask = bestAsk();
      const prices: number[] = [];
      for (let k = DEPTH; k >= 1; k--) prices.push(ask + k - 1);
      for (let k = 0; k < DEPTH; k++) prices.push(bid - k);
      const rows = prices.length;
      const gap = compact ? 2 : 6;
      const rowH = (bottom - top - gap) / rows;
      const priceW = compact ? 34 : 56;
      const unit = (lw - priceW - 6) / 2400;
      if (!compact) {
        c.font = font(10, 600);
        c.textAlign = "left";
        c.fillStyle = pal.muted;
        c.fillText("price ladder · FIFO queue per level", lx, top - 8);
      }
      prices.forEach((p, i) => {
        const y = top + i * rowH + (i >= DEPTH ? gap : 0);
        const isAsk = i < DEPTH;
        const side = isAsk ? pal.bad : pal.good;
        c.font = font(compact ? 7.5 : 9.5, 700);
        c.textAlign = "left";
        c.fillStyle = side;
        c.fillText(fmt(p), lx, y + rowH / 2 + 3);
        let x = lx + priceW;
        const h = rowH - (compact ? 2 : 4);
        for (const o of book.get(p) ?? []) {
          const w = Math.max(3, o.size * unit - 1.5);
          if (x + w > lx + lw) break;
          const flash = o.hit !== undefined ? clamp(1 - (t - o.hit) / 0.4) : 0;
          c.fillStyle = flash > 0 ? rgba(pal.warn, 0.5 + 0.5 * flash) : rgba(side, o.mm ? 0.45 : 0.28);
          c.fillRect(x, y + 1, w, h);
          if (o.mm) {
            c.strokeStyle = env.lane;
            c.lineWidth = 1.4;
            c.strokeRect(x + 0.5, y + 1.5, w - 1, h - 1);
          }
          x += w + 1.5;
        }
      });
      // The spread.
      const sy = top + DEPTH * rowH + gap / 2;
      if (!compact) {
        c.font = font(8.5, 600);
        c.textAlign = "right";
        c.fillStyle = pal.muted;
        c.fillText(`spread ${ask - bid}¢`, lx + lw, sy + 3);
      }

      // Latency histogram.
      const counts = hist;
      const max = Math.max(...counts, 1);
      const hTop = top + (compact ? 4 : 10);
      const hBot = bottom - (compact ? 10 : 22);
      c.font = font(compact ? 7.5 : 10, 600);
      c.textAlign = "left";
      c.fillStyle = pal.muted;
      c.fillText(compact ? "latency" : "matching latency per order", hx, top - (compact ? 2 : 8));
      const bw = hw / BINS;
      counts.forEach((n, i) => {
        const h = (hBot - hTop) * Math.sqrt(n / max);
        c.fillStyle = rgba(env.lane, 0.75);
        c.fillRect(hx + i * bw, hBot - h, Math.max(1, bw - 1.5), h);
      });
      const xOf = (v: number) => hx + (Math.log(v / LAT_MIN) / Math.log(LAT_MAX / LAT_MIN)) * hw;
      const ns = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)} µs` : `${Math.round(v)} ns`);
      const marks: [string, number, string][] = [
        ["p50", pct(0.5), pal.good],
        ["p99", pct(0.99), pal.warn],
        ["p99.9", pct(0.999), pal.bad],
      ];
      marks.forEach(([name, v, col], i) => {
        const x = xOf(v);
        c.strokeStyle = col;
        c.lineWidth = 1.2;
        c.setLineDash([3, 2]);
        c.beginPath();
        c.moveTo(x, hTop - 2);
        c.lineTo(x, hBot);
        c.stroke();
        c.setLineDash([]);
        if (!compact) {
          c.font = font(9, 700);
          c.textAlign = "left";
          c.fillStyle = col;
          c.fillText(`${name} ${ns(v)}`, Math.min(x + 3, hx + hw - 70), hTop + 8 + i * 12);
        }
      });
      c.font = font(compact ? 7 : 9, 600);
      c.fillStyle = pal.muted;
      c.textAlign = "left";
      c.fillText(compact ? `p50 ${ns(pct(0.5))}` : "40 ns", hx, hBot + (compact ? 8 : 12));
      c.textAlign = "right";
      c.fillText(compact ? `p99 ${ns(pct(0.99))}` : "2.5 µs", hx + hw, hBot + (compact ? 8 : 12));
      if (!compact) {
        c.font = font(10, 700);
        c.fillStyle = pal.text;
        c.textAlign = "left";
        const rate = (6.2 + Math.sin(t * 1.3) * 0.08).toFixed(1);
        c.fillText(`${rate}M orders/s · one core`, hx, bottom + 2);
      }

      // Strategy panel: the market maker's P&L, fees taken out.
      const py = env.h - stratH - (compact ? 2 : 4);
      c.font = font(compact ? 7.5 : 10, 600);
      c.textAlign = "left";
      c.fillStyle = env.lane;
      const head = compact ? `MM P&L $${pnl.toFixed(0)}` : `market maker · quotes at the touch · inventory ${inv >= 0 ? "+" : ""}${inv} · fills ${fills}`;
      c.fillText(head, pad, py + (compact ? 10 : 12));
      if (!compact) {
        c.fillStyle = pnl >= 0 ? pal.good : pal.bad;
        c.textAlign = "right";
        c.fillText(`P&L after fees $${pnl.toFixed(2)}`, env.w - pad, py + 12);
        const lx2 = pad;
        const lw2 = env.w - pad * 2;
        const ly = py + 18;
        const lh = stratH - 20;
        if (pnlLine.length > 1) {
          const lo = Math.min(...pnlLine, 0);
          const hi = Math.max(...pnlLine, 0);
          const span = hi - lo || 1;
          const yOf = (v: number) => ly + lh - ((v - lo) / span) * lh;
          c.strokeStyle = "rgba(255, 255, 255, 0.15)";
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(lx2, yOf(0));
          c.lineTo(lx2 + lw2, yOf(0));
          c.stroke();
          c.beginPath();
          pnlLine.forEach((v, i) => {
            const x = lx2 + (lw2 * i) / 79;
            if (i === 0) c.moveTo(x, yOf(v));
            else c.lineTo(x, yOf(v));
          });
          c.strokeStyle = env.lane;
          c.lineWidth = 1.5;
          c.stroke();
        }
      }
    },
  };
}
