"use client";

import { useEffect, useRef, useState } from "react";
import type { Metric } from "@/data/types";
import { usePrefersReducedMotion } from "@/lib/hooks";

/** Splits "~12K" into prefix, number and suffix so only the number animates. */
function parse(value: string): { prefix: string; num: number; suffix: string; decimals: number; commas: boolean } | null {
  const m = value.match(/^([^\d]*)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  const raw = m[2];
  const num = Number(raw.replace(/,/g, ""));
  if (!Number.isFinite(num)) return null;
  const decimals = raw.includes(".") ? raw.split(".")[1].length : 0;
  return { prefix: m[1], num, suffix: m[3], decimals, commas: raw.includes(",") };
}

function CountUp({ value, replay }: { value: string; replay: number }) {
  const reduced = usePrefersReducedMotion();
  const parsed = parse(value);
  const [shown, setShown] = useState(value);
  const raf = useRef(0);

  useEffect(() => {
    if (!parsed || reduced || replay === 0) return;
    const start = performance.now();
    const dur = 650;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      const n = parsed.num * e;
      const text = parsed.commas
        ? Math.round(n).toLocaleString("en-US")
        : n.toFixed(parsed.decimals);
      setShown(`${parsed.prefix}${text}${parsed.suffix}`);
      if (t < 1) raf.current = requestAnimationFrame(tick);
      else setShown(value);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replay]);

  return <>{shown}</>;
}

export function ResultsGrid({ metrics }: { metrics: Metric[] }) {
  const [replays, setReplays] = useState<number[]>(() => metrics.map(() => 0));
  const bump = (i: number) => setReplays((r) => r.map((v, k) => (k === i ? v + 1 : v)));
  return (
    <dl className="mt-5 grid gap-3 sm:grid-cols-3">
      {metrics.map((m, i) => (
        <div
          key={m.label}
          className="card p-4 outline-none"
          tabIndex={0}
          onMouseEnter={() => bump(i)}
          onFocus={() => bump(i)}
        >
          <dd className="font-mono text-2xl font-medium leading-none sm:text-3xl" style={{ color: "var(--lane)" }}>
            <CountUp value={m.value} replay={replays[i]} />
          </dd>
          <dt className="mt-2 text-xs leading-snug text-muted">{m.label}</dt>
        </div>
      ))}
    </dl>
  );
}
