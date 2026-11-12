"use client";

import { useUI } from "@/components/providers/UIProvider";

/**
 * The page background: soft glows in Night Ops and a plain paper wash in
 * Blueprint. No grid lines.
 */
export function GridBackground() {
  const { theme } = useUI();

  return (
    <div aria-hidden="true" className="print-hidden pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: theme === "dark" ? 1 : 0,
          background:
            "radial-gradient(900px 500px at 85% -10%, rgba(34,211,238,0.10), transparent 60%), radial-gradient(700px 500px at -10% 40%, rgba(180,156,255,0.08), transparent 60%), radial-gradient(600px 400px at 60% 110%, rgba(45,212,191,0.06), transparent 60%)",
        }}
      />
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: theme === "light" ? 1 : 0,
          background:
            "radial-gradient(1200px 700px at 50% 0%, rgba(255,255,255,0.7), transparent 70%), linear-gradient(180deg, rgba(30,58,138,0.02), transparent 30%)",
        }}
      />
    </div>
  );
}
