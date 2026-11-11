import { label, mulberry32, rgba, roundRect, type Sim } from "./types";

interface Req {
  age: number;
}

interface Batch {
  size: number;
  t: number;
  tokens: number[];
}

/** Requests grouped into batches on one GPU, tokens streaming out per request. */
export function batching(): Sim {
  let queue: Req[] = [];
  let batches: Batch[] = [];
  let rand = mulberry32(5);
  let arriveIn = 0.2;
  let windowT = 0;
  let served = 0;
  const MAX = 6;

  return {
    reset() {
      queue = [];
      batches = [];
      rand = mulberry32(5);
      arriveIn = 0.2;
      windowT = 0;
      served = 0;
    },
    step(dt) {
      arriveIn -= dt;
      if (arriveIn < 0) {
        queue.push({ age: 0 });
        arriveIn = 0.1 + rand() * 0.3;
      }
      for (const q of queue) q.age += dt;
      windowT += dt;
      if (windowT > 0.95 && queue.length > 0) {
        windowT = 0;
        const size = Math.min(MAX, queue.length);
        queue.splice(0, size);
        batches.push({ size, t: 0, tokens: Array.from({ length: size }, () => 0) });
        served += size;
      }
      for (const b of batches) {
        b.t += dt;
        if (b.t > 0.4) {
          for (let i = 0; i < b.size; i++) {
            b.tokens[i] = Math.min(14, b.tokens[i] + dt * (9 + (i % 3) * 2));
          }
        }
      }
      batches = batches.filter((b) => b.t < 3.2);
      if (batches.length > 2) batches.shift();
    },
    draw(c, env) {
      const { pal, w, h } = env;
      const colQ = 14;
      const colB = w * 0.3;
      const colT = w * 0.52;
      const cell = 10;
      const top = 26;
      // Queue column.
      label(c, env, "queue", colQ, 14);
      queue.slice(0, 12).forEach((q, i) => {
        const y = top + i * (cell + 3);
        roundRect(c, colQ, y, cell, cell, 2);
        c.fillStyle = rgba(pal.text === "#e6edf7" ? "#e6edf7" : "#15213a", Math.min(1, 0.35 + q.age * 0.6));
        c.fill();
      });
      // Batcher box.
      label(c, env, "dynamic batch", colB, 14);
      const bx = colB;
      const bw = w * 0.18;
      const bh = h - top - 32;
      roundRect(c, bx, top, bw, bh, 6);
      c.strokeStyle = rgba(env.lane, 0.8);
      c.setLineDash([4, 4]);
      c.lineWidth = 1;
      c.stroke();
      c.setLineDash([]);
      // Tokens area.
      label(c, env, "tokens out", colT, 14);
      batches.forEach((b, bi) => {
        const groupY = top + 8 + bi * (MAX * (cell + 4) + 10);
        for (let i = 0; i < b.size; i++) {
          const y = groupY + i * (cell + 4);
          if (y + cell > top + bh) continue;
          // Request square inside the batch box; slides right as it goes to the GPU.
          const slide = Math.min(1, Math.max(0, (b.t - 0.1) / 0.3));
          const x = bx + 8 + slide * (bw - cell - 16);
          roundRect(c, x, y, cell, cell, 2);
          c.fillStyle = rgba(env.lane, 0.9);
          c.fill();
          // Token stream.
          const n = Math.floor(b.tokens[i]);
          for (let k = 0; k < n; k++) {
            const tx = colT + k * 7;
            if (tx > w - 14) break;
            c.fillStyle = rgba(env.lane, 0.25 + 0.75 * (k / 14));
            c.fillRect(tx, y + 3, 4, cell - 6);
          }
        }
        // Batch bracket.
        if (b.size > 0) {
          c.strokeStyle = env.lane;
          c.lineWidth = 1;
          const y1 = groupY - 3;
          const y2 = groupY + b.size * (cell + 4) - 2;
          if (y2 < top + bh) {
            c.beginPath();
            c.moveTo(bx - 4, y1);
            c.lineTo(bx - 7, y1);
            c.lineTo(bx - 7, y2);
            c.lineTo(bx - 4, y2);
            c.stroke();
          }
        }
      });
      label(c, env, `served ${served} · batch up to ${MAX}`, 12, h - 10);
      label(c, env, "kv-cache shared by prefix", w - 12, h - 10, "right");
    },
  };
}
