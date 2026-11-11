"use client";

import { motion } from "framer-motion";
import { site } from "@/data/site";
import { usePrefersReducedMotion } from "@/lib/hooks";

export function SignalStrip() {
  const reduced = usePrefersReducedMotion();
  return (
    <section aria-label="Highlights" className="mx-auto max-w-7xl px-4 pb-6 sm:px-6">
      <ul className="marquee-fade -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {site.signals.map((s, i) => (
          <motion.li
            key={s.label}
            className="card flex shrink-0 items-center gap-3 px-3.5 py-2.5"
            initial={reduced ? false : { opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20px" }}
            transition={{ duration: 0.32, delay: reduced ? 0 : i * 0.06, ease: [0.25, 1, 0.5, 1] }}
          >
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 [animation:pulse-ring_2.4s_ease-out_infinite]" style={{ animationDelay: `${i * 0.3}s` }} />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-mono text-sm font-medium text-fg">{s.value}</span>
              <span className="font-mono text-[11px] text-muted">{s.label}</span>
            </span>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
