"use client";

import { motion } from "framer-motion";
import { useUI } from "@/components/providers/UIProvider";
import { usePrefersReducedMotion } from "@/lib/hooks";

/**
 * Theme toggle styled as a panel breaker. Up is Night Ops, down is Blueprint.
 */
export function BreakerSwitch({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useUI();
  const reduced = usePrefersReducedMotion();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to Blueprint light theme" : "Switch to Night Ops dark theme"}
      title={isDark ? "Night Ops (on). Switch to Blueprint." : "Blueprint (on). Switch to Night Ops."}
      className={`group relative flex h-10 items-center gap-2 rounded-lg border border-line bg-surface px-2 transition-colors hover:border-line-strong ${className}`}
    >
      <span className="font-mono text-[10px] leading-none tracking-[0.14em] text-muted select-none">
        <span className="block">NIGHT</span>
        <span className="mt-1 block">BLUE</span>
      </span>
      <span className="relative block h-7 w-4 rounded-sm border border-line-strong bg-bg">
        <motion.span
          className="absolute left-[2px] right-[2px] h-[11px] rounded-[2px] bg-fg"
          style={{ boxShadow: isDark ? "0 0 10px color-mix(in oklab, var(--accent) 60%, transparent)" : "none" }}
          animate={{ top: isDark ? 2 : 13, backgroundColor: isDark ? "var(--accent)" : "var(--fg)" }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 700, damping: 32, mass: 0.6 }}
        />
      </span>
      <span className="sr-only">{isDark ? "Night Ops theme active" : "Blueprint theme active"}</span>
    </button>
  );
}
