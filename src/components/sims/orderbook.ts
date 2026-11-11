import { label, mulberry32, rgba, type Sim } from "./types";

interface Level {
  qty: number;
  flash: number;
}

/** Bid and ask depth bars ticking, with matched orders flashing. */
export function orderbook(): Sim {
  const N = 7;
  let bids: Level[] = [];
  let asks: Level[] = [];
  let rand = mulberry32(31);
  let mid = 100.0;
  let tickAcc = 0;
  let matchAcc = 0;
  let matched = 0;
  let lastFill = 0;

  return {
    reset() {
      rand = mulberry32(31);
      bids = Array.from({ length: N }, (_, i) => ({ qty: 20 + rand() * 60 + i * 6, flash: 0 }));
      asks = Array.from({ length: N }, (_, i) => ({ qty: 20 + rand() * 60 + i * 6, flash: 0 }));
      mid = 100.0;
      tickAcc = 0;
      matchAcc = 0;
      matched = 0;
      lastFill = 0;
    },
    step(dt) {
      tickAcc += dt;
      matchAcc += dt;
      for (const l of [...bids, ...asks]) l.flash = Math.max(0, l.flash - dt * 2.2);
      while (tickAcc > 0.18) {
        tickAcc -= 0.18;
        const side = rand() < 0.5 ? bids : asks;
        const i = Math.floor(rand() * N);
        side[i].qty = Math.max(4, Math.min(120, side[i].qty + (rand() - 0.5) * 30));
      }
      if (matchAcc > 1.1) {
        matchAcc = 0;
        // A crossing order takes liquidity from the top of one side.
        const side = rand() < 0.5 ? bids : asks;
        const take = 15 + rand() * 40;
        let left = take;
        for (let i = 0; i < N && left > 0; i++) {
          const fill = Math.min(side[i].qty, left);
          side[i].qty -= fill;
          side[i].flash = 1;
          left -= fill;
          if (side[i].qty < 4) side[i].qty = 4 + rand() * 20;
        }
        matched += 1;
        lastFill = take - left;
        mid += (side === bids ? -1 : 1) * 0.01;
      }
    },
    draw(c, env) {
      const { pal, w, h } = env;
      const top = 22;
      const bottom = h - 26;
      const rowH = (bottom - top) / N;
      const centerW = 44;
      const cx = w / 2;
      const half = (w - centerW) / 2 - 14;
      const good = pal.glow ? "#4ade80" : "#15803d";
      const bad = pal.glow ? "#fb7185" : "#be123c";
      for (let i = 0; i < N; i++) {
        const y = top + i * rowH;
        const bh = rowH - 4;
        // Bid (left of centre), best bid at the top.
        const b = bids[i];
        const bw = (b.qty / 120) * half;
        c.fillStyle = rgba(good, 0.35 + 0.65 * b.flash);
        c.fillRect(cx - centerW / 2 - bw, y + 2, bw, bh);
        // Ask (right of centre), best ask at the top.
        const a = asks[i];
        const aw = (a.qty / 120) * half;
        c.fillStyle = rgba(bad, 0.35 + 0.65 * a.flash);
        c.fillRect(cx + centerW / 2, y + 2, aw, bh);
        // Flash outline for matched levels.
        if (b.flash > 0.5) {
          c.strokeStyle = rgba(pal.text === "#e6edf7" ? "#e6edf7" : "#15213a", (b.flash - 0.5) * 2);
          c.strokeRect(cx - centerW / 2 - bw, y + 2, bw, bh);
        }
        if (a.flash > 0.5) {
          c.strokeStyle = rgba(pal.text === "#e6edf7" ? "#e6edf7" : "#15213a", (a.flash - 0.5) * 2);
          c.strokeRect(cx + centerW / 2, y + 2, aw, bh);
        }
        // Prices in the centre column.
        c.font = env.monoSmall;
        c.fillStyle = pal.muted;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText((mid - 0.005 - i * 0.01).toFixed(2), cx - centerW / 4 - 2, y + rowH / 2);
        c.fillText((mid + 0.005 + i * 0.01).toFixed(2), cx + centerW / 4 + 2, y + rowH / 2);
      }
      // Spread marker.
      c.strokeStyle = pal.line;
      c.setLineDash([2, 3]);
      c.beginPath();
      c.moveTo(cx, top - 4);
      c.lineTo(cx, bottom);
      c.stroke();
      c.setLineDash([]);
      label(c, env, "bids", 14, 14, "left", good);
      label(c, env, "asks", w - 14, 14, "right", bad);
      label(c, env, `matched ${matched} · last fill ${lastFill.toFixed(0)}`, 14, h - 9);
      label(c, env, "price-time priority", w - 14, h - 9, "right");
    },
  };
}
