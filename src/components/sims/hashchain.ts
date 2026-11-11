import { label, mulberry32, rgba, roundRect, type Sim } from "./types";

interface Block {
  id: number;
  hash: string;
  shown: string;
  tampered: boolean;
  age: number;
}

function fakeHash(rand: () => number): string {
  const chars = "0123456789abcdef";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(rand() * 16)];
  return s;
}

/** Blocks linking into a hash chain. One gets edited and every later link breaks. */
export function hashchain(): Sim {
  let blocks: Block[] = [];
  let rand = mulberry32(11);
  let nextId = 1;
  let acc = 0;
  let cycle = 0;
  let brokenAt = -1;
  let healIn = -1;

  const addBlock = () => {
    blocks.push({ id: nextId++, hash: fakeHash(rand), shown: "", tampered: false, age: 0 });
    if (blocks.length > 7) blocks.shift();
  };

  return {
    reset() {
      blocks = [];
      rand = mulberry32(11);
      nextId = 1;
      acc = 0;
      cycle = 0;
      brokenAt = -1;
      healIn = -1;
      for (let i = 0; i < 5; i++) {
        addBlock();
        blocks[blocks.length - 1].age = 1;
      }
    },
    step(dt) {
      acc += dt;
      cycle += dt;
      for (const b of blocks) b.age = Math.min(1, b.age + dt / 0.35);
      if (brokenAt < 0 && acc > 1.3) {
        acc = 0;
        addBlock();
      }
      if (brokenAt < 0 && cycle > 5.5 && blocks.length >= 4) {
        const idx = 1 + Math.floor(rand() * (blocks.length - 3));
        blocks[idx].tampered = true;
        blocks[idx].shown = fakeHash(rand);
        brokenAt = idx;
        healIn = 2.4;
      }
      if (brokenAt >= 0) {
        healIn -= dt;
        if (healIn < 0) {
          for (const b of blocks) {
            b.tampered = false;
            b.shown = "";
          }
          brokenAt = -1;
          cycle = 0;
          acc = 0;
        }
      }
    },
    draw(c, env) {
      const { pal, w, h } = env;
      const n = blocks.length;
      const gap = 18;
      const bw = Math.min(78, (w - 28 - gap * (n - 1)) / n);
      const bh = Math.min(50, h * 0.3);
      const total = n * bw + (n - 1) * gap;
      const x0 = (w - total) / 2;
      const y = h / 2 - bh / 2 - 6;
      blocks.forEach((b, i) => {
        const x = x0 + i * (bw + gap);
        const broken = brokenAt >= 0 && i > brokenAt;
        const scale = 0.85 + 0.15 * b.age;
        c.save();
        c.translate(x + bw / 2, y + bh / 2);
        c.scale(scale, scale);
        c.translate(-(x + bw / 2), -(y + bh / 2));
        roundRect(c, x, y, bw, bh, 6);
        c.fillStyle = b.tampered ? rgba(pal.warn === "#fbbf24" ? "#fbbf24" : "#a16207", 0.18) : pal.glow ? pal.surface : pal.bg;
        c.fill();
        c.strokeStyle = b.tampered ? pal.warn : broken ? pal.bad : rgba(env.lane, 0.9);
        c.lineWidth = 1.2;
        c.stroke();
        c.font = env.monoSmall;
        c.textAlign = "left";
        c.textBaseline = "alphabetic";
        c.fillStyle = pal.muted;
        c.fillText(`#${b.id}`, x + 7, y + 15);
        c.font = env.mono;
        c.fillStyle = b.tampered ? pal.warn : broken ? pal.bad : pal.text;
        c.fillText(b.shown || b.hash, x + 7, y + 33);
        c.restore();
        if (i < n - 1) {
          const lx1 = x + bw;
          const lx2 = x + bw + gap;
          const ly = y + bh / 2;
          const linkBroken = brokenAt >= 0 && i >= brokenAt;
          c.strokeStyle = linkBroken ? pal.bad : rgba(env.lane, 0.8);
          c.lineWidth = 1.5;
          c.setLineDash(linkBroken ? [3, 3] : []);
          c.beginPath();
          if (linkBroken) {
            c.moveTo(lx1, ly);
            c.lineTo(lx1 + gap * 0.4, ly);
            c.moveTo(lx1 + gap * 0.6, ly);
            c.lineTo(lx2, ly);
          } else {
            c.moveTo(lx1, ly);
            c.lineTo(lx2, ly);
          }
          c.stroke();
          c.setLineDash([]);
          c.beginPath();
          c.moveTo(lx2 - 5, ly - 4);
          c.lineTo(lx2, ly);
          c.lineTo(lx2 - 5, ly + 4);
          c.stroke();
        }
      });
      label(c, env, "sha-256 hash chain · audit log", 12, 11);
      if (brokenAt >= 0) {
        label(c, env, `chain broken at #${blocks[brokenAt].id}: record edited`, w - 12, h - 10, "right", pal.bad);
      } else {
        label(c, env, "chain verified", w - 12, h - 10, "right", pal.good);
      }
      label(c, env, `${blocks[blocks.length - 1]?.id ?? 0} records`, 12, h - 10);
    },
  };
}
