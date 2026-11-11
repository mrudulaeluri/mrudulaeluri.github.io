import { label, mulberry32, rgba, roundRect, type Sim } from "./types";

interface Req {
  t: number;
  hit: boolean;
}

/** Requests hitting a cache, with a live p99 latency sparkline below. */
export function cache(): Sim {
  let reqs: Req[] = [];
  let rand = mulberry32(13);
  let acc = 0;
  let samples: number[] = [];
  let series: number[] = [];
  let seriesAcc = 0;
  let hits = 0;
  let total = 0;

  const p99 = () => {
    if (samples.length === 0) return 0;
    const s = [...samples].sort((a, b) => a - b);
    return s[Math.min(s.length - 1, Math.floor(s.length * 0.99))];
  };

  return {
    reset() {
      reqs = [];
      rand = mulberry32(13);
      acc = 0;
      samples = [];
      series = [];
      seriesAcc = 0;
      hits = 0;
      total = 0;
    },
    step(dt) {
      acc += dt;
      while (acc > 0.11) {
        acc -= 0.11;
        const hit = rand() < 0.95;
        reqs.push({ t: 0, hit });
        total += 1;
        if (hit) hits += 1;
        samples.push(hit ? 6 + rand() * 12 : 40 + rand() * 50);
        if (samples.length > 120) samples.shift();
      }
      for (const r of reqs) r.t += dt / (r.hit ? 0.9 : 1.6);
      reqs = reqs.filter((r) => r.t < 1);
      seriesAcc += dt;
      if (seriesAcc > 0.25) {
        seriesAcc = 0;
        series.push(p99());
        if (series.length > 60) series.shift();
      }
    },
    draw(c, env) {
      const { pal, w, h } = env;
      const laneY = h * 0.34;
      const boxW = Math.min(74, w * 0.2);
      const boxH = 30;
      const xClient = 14;
      const xCache = w * 0.42 - boxW / 2;
      const xDb = w - 14 - boxW;
      const box = (x: number, text: string, strong: boolean) => {
        roundRect(c, x, laneY - boxH / 2, boxW, boxH, 6);
        c.fillStyle = pal.glow ? pal.surface : pal.bg;
        c.fill();
        c.strokeStyle = strong ? env.lane : pal.line;
        c.lineWidth = 1.2;
        c.stroke();
        c.font = env.mono;
        c.fillStyle = pal.text;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(text, x + boxW / 2, laneY);
      };
      // Rails.
      c.strokeStyle = pal.line;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(xClient + boxW, laneY);
      c.lineTo(xDb, laneY);
      c.stroke();
      box(xClient, "client", false);
      box(xCache, "redis", true);
      box(xDb, "postgres", false);
      // Requests.
      for (const r of reqs) {
        let x: number;
        let y = laneY - 6;
        if (r.hit) {
          // Out to cache and back.
          const p = r.t < 0.5 ? r.t * 2 : (1 - r.t) * 2;
          x = xClient + boxW + p * (xCache - xClient - boxW);
          y = r.t < 0.5 ? laneY - 6 : laneY + 6;
        } else {
          const p = r.t < 0.5 ? r.t * 2 : (1 - r.t) * 2;
          x = xClient + boxW + p * (xDb - xClient - boxW);
          y = r.t < 0.5 ? laneY - 6 : laneY + 6;
        }
        c.fillStyle = r.hit ? env.lane : pal.warn;
        c.beginPath();
        c.arc(x, y, 2.4, 0, Math.PI * 2);
        c.fill();
      }
      // Sparkline.
      const sx = 14;
      const sy = h * 0.6;
      const sw = w - 28;
      const sh = h * 0.26;
      c.strokeStyle = pal.line;
      c.beginPath();
      c.moveTo(sx, sy + sh);
      c.lineTo(sx + sw, sy + sh);
      c.stroke();
      if (series.length > 1) {
        const max = Math.max(60, ...series);
        c.strokeStyle = env.lane;
        c.lineWidth = 1.5;
        c.beginPath();
        series.forEach((v, i) => {
          const x = sx + (i / 59) * sw;
          const y = sy + sh - (v / max) * sh;
          if (i === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        });
        c.stroke();
        const lastX = sx + ((series.length - 1) / 59) * sw;
        const lastY = sy + sh - (series[series.length - 1] / max) * sh;
        c.fillStyle = env.lane;
        c.beginPath();
        c.arc(lastX, lastY, 2.5, 0, Math.PI * 2);
        c.fill();
      }
      label(c, env, "p99 latency", sx, sy - 4);
      label(c, env, `p99 ${p99().toFixed(0)}ms`, w - 14, sy - 4, "right", pal.text);
      label(c, env, `hit rate ${total ? Math.round((hits / total) * 100) : 0}%`, 14, h - 8);
      label(c, env, "token-bucket limited", w - 14, h - 8, "right");
    },
  };
}
