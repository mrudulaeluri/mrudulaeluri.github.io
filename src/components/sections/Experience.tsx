"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { experience, type Role } from "@/data/experience";
import { Section } from "@/components/ui/Section";
import { usePrefersReducedMotion } from "@/lib/hooks";

/** Deterministic short hash so each role reads like a commit. */
function shortHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

function Commit({ role, last }: { role: Role; last: boolean }) {
  const current = role.end === "present";
  return (
    <li className="relative flex gap-4 pb-8 last:pb-0">
      <div className="flex w-5 flex-col items-center">
        <span
          className={`mt-1.5 h-3 w-3 shrink-0 rounded-full border-2 ${
            current ? "border-accent bg-accent shadow-[var(--glow)]" : "border-line-strong bg-bg"
          }`}
          aria-hidden="true"
        />
        {!last && <span className="mt-1 w-px flex-1 bg-line-strong" aria-hidden="true" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
          <span className="text-accent">{shortHash(role.id + role.title)}</span>
          <span>
            {role.start} {"->"} {role.end}
          </span>
          {current && <span className="rounded border border-line px-1.5 py-px text-[10px] uppercase tracking-wider">HEAD</span>}
        </div>
        <h3 className="mt-1 text-base font-semibold sm:text-lg">
          {role.title} <span className="font-normal text-muted">at</span> {role.org}
        </h3>
        {role.summary && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">{role.summary}</p>}
      </div>
    </li>
  );
}

export function Experience() {
  const [open, setOpen] = useState(false);
  const reduced = usePrefersReducedMotion();
  const visible = experience.filter((r) => !r.collapsed);
  const collapsed = experience.filter((r) => r.collapsed);

  return (
    <Section id="experience" label="git log --graph" title="Experience" intro="Each role is a commit. The newest is at the top.">
      <ol className="max-w-3xl">
        {visible.map((r, i) => (
          <Commit key={r.id} role={r} last={!open && i === visible.length - 1} />
        ))}
        <AnimatePresence initial={false}>
          {open &&
            collapsed.map((r, i) => (
              <motion.div
                key={r.id}
                initial={reduced ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.24, delay: i * 0.04 }}
              >
                <Commit role={r} last={i === collapsed.length - 1} />
              </motion.div>
            ))}
        </AnimatePresence>
      </ol>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="chip mt-6 ml-9"
      >
        {open ? "show fewer" : `show ${collapsed.length} earlier roles`}
      </button>
    </Section>
  );
}
