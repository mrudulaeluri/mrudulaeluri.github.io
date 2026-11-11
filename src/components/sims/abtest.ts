import { label, mulberry32, rgba, type Sim } from "./types";

/** Two distributions separating as samples accumulate, with a confidence band. */
export function abtest(): Sim {
  let n = 0;
  let rand = mulberry32(17);
  let noiseA = 0;
  let noiseB = 0;
  const pA = 0.5;
  const pB = 0.53;
  let holdT = 0;

  const se = (p: number, k: number) => Math.sqrt((p * (1 - p)) / Math.max(k, 10));

  return {
    reset() {
      n = 0;
      rand = mulberry32(17);
      noiseA = 0;
      noiseB = 0;
      holdT = 0;
    },
    step(dt, env) {
      if (n < 2400) {
        n += dt * 320;
        // Sample noise shrinks as n grows.
        noiseA += ((rand() - 0.5) * 0.02 * (600 / (n + 300)) - noiseA) * dt * 2;
        noiseB += ((rand() - 0.5) * 0.02 * (600 / (n + 300)) - noiseB) * dt * 2;
      } else {
        holdT += dt;
        if (holdT > 2.4) this.reset(env);
      }
    },
    draw(c, env) {
      const { pal, w, h } = env;
      const left = 14;
      const right = w - 14;
      const base = h - 46;
      const top = 22;
      const xMin = 0.42;
      const xMax = 0.62;
      const X = (v: number) => left + ((v - xMin) / (xMax - xMin)) * (right - left);
      const muA = pA + noiseA;
      const muB = pB + noiseB;
      const sdA = Math.max(0.004, se(pA, n));
      const sdB = Math.max(0.004, se(pB, n));
      const peak = 1 / (Math.sqrt(2 * Math.PI) * 0.004);
      const curve = (mu: number, sd: number, color: string, fill: string) => {
        c.beginPath();
        c.moveTo(left, base);
        for (let x = left; x <= right; x += 2) {
          const v = xMin + ((x - left) / (right - left)) * (xMax - xMin);
          const d = Math.exp(-0.5 * ((v - mu) / sd) ** 2) / (Math.sqrt(2 * Math.PI) * sd);
          const y = base - (d / peak) * (base - top);
          c.lineTo(x, y);
        }
        c.lineTo(right, base);
        c.closePath();
        c.fillStyle = fill;
        c.fill();
        c.strokeStyle = color;
        c.lineWidth = 1.5;
        c.stroke();
      };
      const mutedHex = pal.glow ? "#9aa9c0" : "#4b5873";
      curve(muA, sdA, pal.muted, rgba(mutedHex, 0.18));
      curve(muB, sdB, env.lane, rgba(env.lane, 0.22));
      // Baseline.
      c.strokeStyle = pal.line;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(left, base);
      c.lineTo(right, base);
      c.stroke();
      label(c, env, "A", X(muA), top - 6, "center", pal.muted);
      label(c, env, "B", X(muB), top - 6, "center", env.lane);
      // Confidence interval of the difference, shown as a band below the axis.
      const diff = muB - muA;
      const seDiff = Math.sqrt(sdA * sdA + sdB * sdB);
      const lo = diff - 1.96 * seDiff;
      const hi = diff + 1.96 * seDiff;
      const cy = base + 16;
      const cx = (v: number) => X(0.52 + v);
      c.strokeStyle = pal.line;
      c.beginPath();
      c.moveTo(cx(0), cy - 5);
      c.lineTo(cx(0), cy + 5);
      c.stroke();
      const significant = lo > 0;
      c.strokeStyle = significant ? pal.good : pal.muted;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(cx(lo), cy);
      c.lineTo(cx(hi), cy);
      c.stroke();
      c.fillStyle = significant ? pal.good : pal.muted;
      c.beginPath();
      c.arc(cx(diff), cy, 3, 0, Math.PI * 2);
      c.fill();
      label(c, env, `n = ${Math.floor(n).toLocaleString()} per arm`, 12, h - 8);
      label(
        c,
        env,
        significant ? "95% CI excludes 0" : "95% CI of lift includes 0",
        w - 12,
        h - 8,
        "right",
        significant ? pal.good : pal.muted,
      );
    },
  };
}
