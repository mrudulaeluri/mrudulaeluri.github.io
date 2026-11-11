"use client";

import { useEffect, useRef, useState } from "react";
import { lanes } from "@/data/lanes";
import { useUI } from "@/components/providers/UIProvider";
import { usePrefersReducedMotion } from "@/lib/hooks";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  size: number;
}

/** A short burst of lane-colored packets when someone types "hire". */
export function Celebration() {
  const { celebrateTick, theme, toast } = useUI();
  const reduced = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (celebrateTick === 0) return;
    toast("Nice. Let's talk.");
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    setActive(true);
    const colors = lanes.map((l) => (theme === "dark" ? l.dark : l.light));
    const parts: Particle[] = [];
    for (let i = 0; i < 90; i++) {
      const a = Math.PI * (1.1 + Math.random() * 0.8);
      const sp = 260 + Math.random() * 420;
      parts.push({
        x: w / 2,
        y: h * 0.7,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        color: colors[i % colors.length],
        life: 1,
        size: 3 + Math.random() * 4,
      });
    }
    let last = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      let alive = 0;
      for (const p of parts) {
        p.vy += 780 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt * 0.7;
        if (p.life <= 0) continue;
        alive++;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size * 0.6);
      }
      ctx.globalAlpha = 1;
      if (alive > 0) raf = requestAnimationFrame(loop);
      else setActive(false);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [celebrateTick]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[85] h-full w-full"
      style={{ display: active ? "block" : "none" }}
    />
  );
}
