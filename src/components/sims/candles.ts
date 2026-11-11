import { label, mulberry32, rgba, type Sim } from "./types";

interface Candle {
  o: number;
  h: number;
  l: number;
  c: number;
}

interface Tick {
  price: number;
  t: number;
}

/** Ticks flowing into candlesticks that build in real time. */
export function candles(): Sim {
  let rand = mulberry32(21);
  let price = 100;
  let done: Candle[] = [];
  let cur: Candle = { o: 100, h: 100, l: 100, c: 100 };
  let ticks: Tick[] = [];
  let tickAcc = 0;
  let intervalT = 0;
  let count = 0;
  const N = 18;

  return {
    reset() {
      rand = mulberry32(21);
      price = 100;
      done = [];
      cur = { o: 100, h: 100, l: 100, c: 100 };
      ticks = [];
      tickAcc = 0;
      intervalT = 0;
      count = 0;
    },
    step(dt) {
      tickAcc += dt;
      intervalT += dt;
      while (tickAcc > 0.06) {
        tickAcc -= 0.06;
        price += (rand() - 0.5) * 0.9 + (100 - price) * 0.01;
        cur.c = price;
        cur.h = Math.max(cur.h, price);
        cur.l = Math.min(cur.l, price);
        ticks.push({ price, t: 0 });
        count += 1;
      }
      for (const t of ticks) t.t += dt / 0.7;
      ticks = ticks.filter((t) => t.t < 1);
      if (intervalT > 1.3) {
        intervalT = 0;
        done.push(cur);
        if (done.length > N) done.shift();
        cur = { o: price, h: price, l: price, c: price };
      }
    },
    draw(c, env) {
      const { pal, w, h } = env;
      const all = [...done, cur];
      const lo = Math.min(...all.map((k) => k.l)) - 0.5;
      const hi = Math.max(...all.map((k) => k.h)) + 0.5;
      const top = 20;
      const bottom = h - 26;
      const y = (p: number) => bottom - ((p - lo) / (hi - lo)) * (bottom - top);
      const left = 14;
      const right = w - 60;
      const slot = (right - left) / (N + 1);
      const bw = Math.max(3, slot * 0.55);
      // Grid lines.
      c.strokeStyle = pal.line;
      c.lineWidth = 1;
      for (let i = 0; i <= 3; i++) {
        const gy = top + ((bottom - top) * i) / 3;
        c.beginPath();
        c.moveTo(left, gy);
        c.lineTo(right, gy);
        c.stroke();
      }
      all.forEach((k, i) => {
        const x = left + (i + 0.5) * slot;
        const up = k.c >= k.o;
        const col = up ? pal.good : pal.bad;
        const live = i === all.length - 1;
        c.strokeStyle = live ? rgba(col === pal.good ? (pal.glow ? "#4ade80" : "#15803d") : pal.glow ? "#fb7185" : "#be123c", 0.6) : col;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(x, y(k.h));
        c.lineTo(x, y(k.l));
        c.stroke();
        const yo = y(k.o);
        const yc = y(k.c);
        const bh = Math.max(1.5, Math.abs(yc - yo));
        c.fillStyle = live ? rgba(col === pal.good ? (pal.glow ? "#4ade80" : "#15803d") : pal.glow ? "#fb7185" : "#be123c", 0.55) : col;
        c.fillRect(x - bw / 2, Math.min(yo, yc), bw, bh);
      });
      // Ticks drifting into the live candle from the right.
      const liveX = left + (all.length - 0.5) * slot;
      for (const t of ticks) {
        const e = 1 - Math.pow(1 - t.t, 2);
        const x = w - 20 + (liveX - (w - 20)) * e;
        c.fillStyle = rgba(env.lane, 1 - t.t * 0.7);
        c.beginPath();
        c.arc(x, y(t.price), 1.8, 0, Math.PI * 2);
        c.fill();
      }
      label(c, env, "ticks", w - 12, 14, "right", env.lane);
      label(c, env, price.toFixed(2), w - 12, y(price) + 3, "right", pal.text);
      label(c, env, `kafka -> clickhouse · ${count} ticks`, 12, h - 9);
      label(c, env, "1s to 1d OHLCV rollups", w - 12, h - 9, "right");
    },
  };
}
