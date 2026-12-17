import type { Palette } from "@/lib/theme";

export interface SimEnv {
  w: number;
  h: number;
  pal: Palette;
  /** Lane color for the theme. */
  lane: string;
  mono: string;
  monoSmall: string;
  /** Draw labels as dark text on a white chip. */
  chips?: boolean;
  /** Draw labels in white, for a small panel where grey would not show. */
  bright?: boolean;
}

export interface Sim {
  reset(env: SimEnv): void;
  step(dt: number, env: SimEnv): void;
  draw(c: CanvasRenderingContext2D, env: SimEnv): void;
  /** Whether a point (in sim units) is over something that can be clicked. */
  hit?(x: number, y: number, env: SimEnv): boolean;
  /** A click at a point, in sim units. */
  click?(x: number, y: number, env: SimEnv): void;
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
  c.textAlign = align;
  c.textBaseline = "alphabetic";
  if (env.chips) {
    const w = c.measureText(text).width;
    const left = align === "right" ? x - w : align === "center" ? x - w / 2 : x;
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.roundRect(left - 6, y - 11.5, w + 12, 15.5, 3);
    c.fill();
    c.fillStyle = color === env.pal.good ? "#166534" : color === env.pal.bad ? "#be123c" : "#0b1430";
    c.fillText(text, x, y);
    return;
  }
  c.fillStyle = color ?? (env.bright ? "#ffffff" : env.pal.muted);
  c.fillText(text, x, y);
}
