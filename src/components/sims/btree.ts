import { label, mulberry32, rgba, roundRect, type Sim } from "./types";

interface Node {
  keys: number[];
  children: Node[];
  leaf: boolean;
  flash: number;
  x: number;
  y: number;
  w: number;
}

const MAX_KEYS = 3;

/** B+ tree nodes splitting as keys insert. */
export function btree(): Sim {
  let root: Node = { keys: [], children: [], leaf: true, flash: 0, x: 0, y: 0, w: 0 };
  let rand = mulberry32(29);
  let used = new Set<number>();
  let acc = 0;
  let falling: { key: number; t: number; tx: number; ty: number } | null = null;
  let resetIn = -1;
  let inserted = 0;

  const mk = (keys: number[], children: Node[], leaf: boolean): Node => ({
    keys,
    children,
    leaf,
    flash: 1,
    x: 0,
    y: 0,
    w: 0,
  });

  const insert = (node: Node, key: number): { key: number; right: Node } | null => {
    if (node.leaf) {
      node.keys.push(key);
      node.keys.sort((a, b) => a - b);
    } else {
      let i = 0;
      while (i < node.keys.length && key >= node.keys[i]) i++;
      const split = insert(node.children[i], key);
      if (split) {
        node.keys.splice(i, 0, split.key);
        node.children.splice(i + 1, 0, split.right);
      }
    }
    if (node.keys.length > MAX_KEYS) {
      const mid = Math.ceil(node.keys.length / 2);
      node.flash = 1;
      if (node.leaf) {
        const right = mk(node.keys.slice(mid), [], true);
        node.keys = node.keys.slice(0, mid);
        return { key: right.keys[0], right };
      }
      const up = node.keys[mid];
      const right = mk(node.keys.slice(mid + 1), node.children.slice(mid + 1), false);
      node.keys = node.keys.slice(0, mid);
      node.children = node.children.slice(0, mid + 1);
      return { key: up, right };
    }
    return null;
  };

  const height = (n: Node): number => (n.leaf ? 1 : 1 + height(n.children[0]));

  const layout = (env: { w: number; h: number }) => {
    const levels: Node[][] = [];
    const walk = (n: Node, d: number) => {
      (levels[d] ??= []).push(n);
      n.children.forEach((ch) => walk(ch, d + 1));
    };
    walk(root, 0);
    const H = levels.length;
    const top = 24;
    const gapY = H > 1 ? (env.h - 50 - top) / (H - 1) : 0;
    // Leaves first, evenly spaced.
    const leaves = levels[H - 1];
    const kw = 16;
    const widths = leaves.map((n) => Math.max(kw, n.keys.length * kw) + 8);
    const totalW = widths.reduce((a, b) => a + b, 0) + (leaves.length - 1) * 10;
    let x = Math.max(8, (env.w - totalW) / 2);
    leaves.forEach((n, i) => {
      n.w = widths[i];
      n.x = x;
      n.y = top + (H - 1) * gapY;
      x += widths[i] + 10;
    });
    for (let d = H - 2; d >= 0; d--) {
      for (const n of levels[d]) {
        n.w = Math.max(kw, n.keys.length * kw) + 8;
        const first = n.children[0];
        const last = n.children[n.children.length - 1];
        n.x = (first.x + last.x + last.w) / 2 - n.w / 2;
        n.y = top + d * gapY;
      }
    }
    return levels;
  };

  return {
    reset() {
      root = { keys: [], children: [], leaf: true, flash: 0, x: 0, y: 0, w: 0 };
      rand = mulberry32(29);
      used = new Set();
      acc = 0;
      falling = null;
      resetIn = -1;
      inserted = 0;
    },
    step(dt, env) {
      acc += dt;
      if (resetIn >= 0) {
        resetIn -= dt;
        if (resetIn < 0) this.reset(env);
        return;
      }
      const decay = (n: Node) => {
        n.flash = Math.max(0, n.flash - dt * 1.6);
        n.children.forEach(decay);
      };
      decay(root);
      if (falling) {
        falling.t += dt / 0.35;
        if (falling.t >= 1) {
          insert(root, falling.key);
          inserted += 1;
          falling = null;
          if (height(root) >= 3 && inserted >= 14) resetIn = 1.8;
        }
      } else if (acc > 0.55) {
        acc = 0;
        let key = 10 + Math.floor(rand() * 89);
        let guard = 0;
        while (used.has(key) && guard++ < 50) key = 10 + Math.floor(rand() * 89);
        used.add(key);
        layout(env);
        // Find target leaf for the animation.
        let n = root;
        while (!n.leaf) {
          let i = 0;
          while (i < n.keys.length && key >= n.keys[i]) i++;
          n = n.children[i];
        }
        falling = { key, t: 0, tx: n.x + n.w / 2, ty: n.y };
      }
    },
    draw(c, env) {
      const { pal, w, h } = env;
      const levels = layout(env);
      const kw = 16;
      const nh = 20;
      // Edges.
      c.strokeStyle = pal.line;
      c.lineWidth = 1;
      for (const level of levels) {
        for (const n of level) {
          for (const ch of n.children) {
            c.beginPath();
            c.moveTo(n.x + n.w / 2, n.y + nh);
            c.lineTo(ch.x + ch.w / 2, ch.y);
            c.stroke();
          }
        }
      }
      // Nodes.
      for (const level of levels) {
        for (const n of level) {
          roundRect(c, n.x, n.y, n.w, nh, 4);
          c.fillStyle = n.flash > 0 ? rgba(pal.warn === "#fbbf24" ? "#fbbf24" : "#a16207", 0.25 * n.flash) : pal.glow ? pal.surface : pal.bg;
          c.fill();
          c.strokeStyle = n.flash > 0 ? pal.warn : n.leaf ? rgba(env.lane, 0.9) : pal.text;
          c.lineWidth = n.flash > 0 ? 1.5 : 1;
          c.stroke();
          c.font = env.monoSmall;
          c.fillStyle = pal.text;
          c.textAlign = "center";
          c.textBaseline = "middle";
          n.keys.forEach((k, i) => {
            c.fillText(String(k), n.x + 4 + i * kw + kw / 2, n.y + nh / 2 + 0.5);
            if (i < n.keys.length - 1) {
              c.strokeStyle = pal.line;
              c.beginPath();
              c.moveTo(n.x + 4 + (i + 1) * kw, n.y + 4);
              c.lineTo(n.x + 4 + (i + 1) * kw, n.y + nh - 4);
              c.stroke();
            }
          });
        }
      }
      // Leaf sibling links.
      const leaves = levels[levels.length - 1];
      c.strokeStyle = rgba(env.lane, 0.5);
      c.setLineDash([2, 3]);
      for (let i = 0; i < leaves.length - 1; i++) {
        const a = leaves[i];
        const b = leaves[i + 1];
        c.beginPath();
        c.moveTo(a.x + a.w, a.y + nh / 2);
        c.lineTo(b.x, b.y + nh / 2);
        c.stroke();
      }
      c.setLineDash([]);
      if (falling) {
        const e = 1 - Math.pow(1 - Math.min(1, falling.t), 3);
        const x = w / 2 + (falling.tx - w / 2) * e;
        const y = -10 + (falling.ty - 4 + 10) * e;
        roundRect(c, x - 9, y - 8, 18, 16, 3);
        c.fillStyle = rgba(env.lane, 0.9);
        c.fill();
        c.font = env.monoSmall;
        c.fillStyle = pal.glow ? "#070b16" : "#ffffff";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(String(falling.key), x, y + 0.5);
      }
      label(c, env, `b+ tree · order 4 · ${inserted} keys`, 12, h - 9);
      label(c, env, "wal + lru-k buffer pool", w - 12, h - 9, "right");
    },
  };
}
