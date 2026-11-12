"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { experience, type Role, type RoleCategory } from "@/data/experience";
import { Section } from "@/components/ui/Section";
import { usePrefersReducedMotion } from "@/lib/hooks";

type Tab = "all" | RoleCategory;

const tabs: { id: Tab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "engineering", label: "Engineering" },
  { id: "teaching", label: "Teaching & Leadership" },
];

const isPlaceholder = (text: string) => /^\[.*\]$/.test(text.trim());

/** Bolds numbers and metric-like tokens inside a bullet. */
function Highlighted({ text }: { text: string }) {
  if (isPlaceholder(text)) {
    return <span className="italic text-muted">{text}</span>;
  }
  const parts = text.split(/(\b\d[\d,.]*(?:%|\+|x|ms|M\+|K\+|M|K)?(?:-\d[\d,.]*%?)?\b|\bzero\b)/g);
  return (
    <>
      {parts.map((part, i) =>
        /^(\d|zero)/.test(part) ? (
          <strong key={i} className="font-semibold text-fg">
            {part}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function RoleDetail({ role }: { role: Role }) {
  return (
    <div className="space-y-5" data-lane="backend">
      <div>
        <h3 className="text-2xl font-bold">{role.title}</h3>
        <p className="mt-1 text-base text-muted">
          {role.org} · {role.location}
        </p>
        <p className="mt-1 font-mono text-xs text-muted">
          {role.start} {"->"} {role.end}
        </p>
      </div>
      {role.metrics && role.metrics.length > 0 && (
        <dl className="flex flex-wrap gap-2">
          {role.metrics.map((m) => (
            <div key={m.label} className="rounded-lg border border-line bg-surface px-3 py-2">
              <dd className="font-mono text-lg font-medium leading-none" style={{ color: "var(--lane)" }}>
                {m.value}
              </dd>
              <dt className="mt-1 text-[11px] text-muted">{m.label}</dt>
            </div>
          ))}
        </dl>
      )}
      <ul className="space-y-2.5 text-[15px] leading-relaxed text-muted">
        {role.bullets.map((b) => (
          <li key={b} className="flex gap-3">
            <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--lane)" }} aria-hidden="true" />
            <span>
              <Highlighted text={b} />
            </span>
          </li>
        ))}
      </ul>
      <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
        {role.tech.map((t) => (
          <li key={t} className="rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] text-muted">
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Experience() {
  const [tab, setTab] = useState<Tab>("all");
  const roles = useMemo(() => experience.filter((r) => tab === "all" || r.category === tab), [tab]);
  const [activeId, setActiveId] = useState(experience[0].id);
  const [openId, setOpenId] = useState<string | null>(experience[0].id);
  const reduced = usePrefersReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);

  // Keep the selection inside the filtered list.
  useEffect(() => {
    if (!roles.some((r) => r.id === activeId)) setActiveId(roles[0]?.id ?? "");
  }, [roles, activeId]);

  const active = roles.find((r) => r.id === activeId) ?? roles[0];

  const onListKey = (e: React.KeyboardEvent) => {
    const i = roles.findIndex((r) => r.id === activeId);
    let next = i;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (i + 1) % roles.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (i - 1 + roles.length) % roles.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = roles.length - 1;
    else return;
    e.preventDefault();
    setActiveId(roles[next].id);
    listRef.current?.querySelector<HTMLElement>(`[data-role="${roles[next].id}"]`)?.focus();
  };

  return (
    <Section id="experience" intro="Eight roles across engineering, teaching and leadership. Pick one to read the details.">
      <div role="group" aria-label="Filter roles" className="mb-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t.id} type="button" className="chip" aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Desktop: two panels. */}
      <div className="hidden gap-8 md:grid md:grid-cols-[300px_1fr] lg:grid-cols-[340px_1fr]">
        <div ref={listRef} role="tablist" aria-orientation="vertical" aria-label="Roles" onKeyDown={onListKey} className="relative flex flex-col gap-1">
          {roles.map((r) => {
            const selected = r.id === active?.id;
            return (
              <button
                key={r.id}
                type="button"
                role="tab"
                data-role={r.id}
                id={`role-tab-${r.id}`}
                aria-selected={selected}
                aria-controls={`role-panel-${r.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveId(r.id)}
                onFocus={() => setActiveId(r.id)}
                className={`relative rounded-xl px-4 py-3 text-left transition-colors ${selected ? "text-fg" : "text-muted hover:text-fg"}`}
              >
                {selected && (
                  <motion.span
                    layoutId="role-indicator"
                    className="absolute inset-0 rounded-xl border border-line-strong bg-bg-elev"
                    style={{ boxShadow: "0 0 0 1px color-mix(in oklab, var(--lane) 30%, transparent), 0 0 24px -8px color-mix(in oklab, var(--lane) 45%, transparent)" }}
                    transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 38 }}
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 block font-heading text-[15px] font-semibold">{r.org}</span>
                <span className="relative z-10 block text-sm">{r.title}</span>
                <span className="relative z-10 mt-0.5 block font-mono text-[11px] text-muted">
                  {r.start} {"->"} {r.end}
                </span>
                {selected && <span className="absolute inset-y-3 left-0 z-10 w-[3px] rounded-full" style={{ background: "var(--lane)" }} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
        <div className="card card-static min-h-[360px] p-6 sm:p-8" data-lane="backend">
          <AnimatePresence mode="wait" initial={false}>
            {active && (
              <motion.div
                key={active.id}
                role="tabpanel"
                id={`role-panel-${active.id}`}
                aria-labelledby={`role-tab-${active.id}`}
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <RoleDetail role={active} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile: accordion. */}
      <div className="flex flex-col gap-2 md:hidden">
        {roles.map((r) => {
          const open = openId === r.id;
          return (
            <div key={r.id} className="card card-static overflow-hidden" data-lane="backend">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`acc-${r.id}`}
                onClick={() => setOpenId(open ? null : r.id)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
              >
                <span>
                  <span className="block font-heading text-[15px] font-semibold">{r.org}</span>
                  <span className="block text-sm text-muted">{r.title}</span>
                  <span className="block font-mono text-[11px] text-muted">
                    {r.start} {"->"} {r.end}
                  </span>
                </span>
                <span className={`font-mono text-muted transition-transform ${open ? "rotate-45" : ""}`} aria-hidden="true">
                  +
                </span>
              </button>
              {open && (
                <div id={`acc-${r.id}`} className="border-t border-line px-4 py-4">
                  <RoleDetail role={r} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Section>
  );
}
