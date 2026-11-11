import type { Palette } from "@/lib/theme";

export interface SimEnv {
  w: number;
  h: number;
  pal: Palette;
  /** Lane color for the theme. */
  lane: string;
  mono: string;
  monoSmall: string;
}

export interface Sim {
  reset(env: SimEnv): void;
  step(dt: number, env: SimEnv): void;
  draw(c: CanvasRenderingContext2D, env: SimEnv): void;
}

export type SimFactory = () => Sim;

export function rgba(hex: string, a: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rr, y);
  c.arcTo(x + w, y, x + w, y + h, rr);
  c.arcTo(x + w, y + h, x, y + h, rr);
  c.arcTo(x, y + h, x, y, rr);
  c.arcTo(x, y, x + w, y, rr);
  c.closePath();
}

/** Small deterministic PRNG so static frames look the same on every render. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function label(c: CanvasRenderingContext2D, env: SimEnv, text: string, x: number, y: number, align: CanvasTextAlign = "left", color?: string) {
  c.font = env.monoSmall;
  c.fillStyle = color ?? env.pal.muted;
  c.textAlign = align;
  c.textBaseline = "alphabetic";
  c.fillText(text, x, y);
}
