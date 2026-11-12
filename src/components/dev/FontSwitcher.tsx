"use client";

import { useEffect, useState } from "react";
import localFont from "next/font/local";
import { IBM_Plex_Mono, Manrope, Syne } from "next/font/google";

/**
 * Dev-only font pairing switcher. Only loaded when NODE_ENV is "development",
 * so none of these fonts ship in a production build.
 */
const clash = localFont({
  src: [
    { path: "../../fonts/clash-display-400.woff2", weight: "400" },
    { path: "../../fonts/clash-display-500.woff2", weight: "500" },
    { path: "../../fonts/clash-display-600.woff2", weight: "600" },
    { path: "../../fonts/clash-display-700.woff2", weight: "700" },
  ],
  variable: "--font-clash",
  display: "swap",
});

const satoshi = localFont({
  src: [
    { path: "../../fonts/satoshi-400.woff2", weight: "400" },
    { path: "../../fonts/satoshi-500.woff2", weight: "500" },
    { path: "../../fonts/satoshi-700.woff2", weight: "700" },
  ],
  variable: "--font-satoshi",
  display: "swap",
});

const syne = Syne({ subsets: ["latin"], variable: "--font-syne", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono", display: "swap" });

type PairingId = "A" | "B" | "C";

const pairings: Record<PairingId, { label: string; display: string; body: string; mono: string }> = {
  A: { label: "Bricolage Grotesque + Inter + JetBrains Mono", display: "var(--font-bricolage)", body: "var(--font-inter)", mono: "var(--font-jetbrains-mono)" },
  B: { label: "Clash Display + Satoshi + JetBrains Mono", display: "var(--font-clash)", body: "var(--font-satoshi)", mono: "var(--font-jetbrains-mono)" },
  C: { label: "Syne + Manrope + IBM Plex Mono", display: "var(--font-syne)", body: "var(--font-manrope)", mono: "var(--font-plex-mono)" },
};

const KEY = "me-font-pairing";

export function FontSwitcher() {
  const [pairing, setPairing] = useState<PairingId>("A");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    for (const f of [clash, satoshi, syne, manrope, plexMono]) html.classList.add(f.variable);
    try {
      const saved = localStorage.getItem(KEY) as PairingId | null;
      if (saved && pairings[saved]) setPairing(saved);
    } catch {
      /* storage unavailable */
    }
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const p = pairings[pairing];
    html.style.setProperty("--font-display", `${p.display}, ui-sans-serif, system-ui, sans-serif`);
    html.style.setProperty("--font-body-family", `${p.body}, ui-sans-serif, system-ui, sans-serif`);
    html.style.setProperty("--font-mono-family", `${p.mono}, ui-monospace, monospace`);
    try {
      localStorage.setItem(KEY, pairing);
    } catch {
      /* storage unavailable */
    }
  }, [pairing]);

  return (
    <div className="fixed bottom-4 left-4 z-[70] font-mono text-xs">
      <button type="button" className="chip" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        fonts: {pairing}
      </button>
      {open && (
        <div className="card mt-2 w-72 p-3" role="radiogroup" aria-label="Font pairing (development only)">
          {(Object.keys(pairings) as PairingId[]).map((id) => (
            <label key={id} className="flex cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 hover:bg-surface">
              <input type="radio" name="font-pairing" value={id} checked={pairing === id} onChange={() => setPairing(id)} className="mt-0.5" />
              <span>
                <span className="font-medium text-fg">{id}</span> <span className="text-muted">{pairings[id].label}</span>
              </span>
            </label>
          ))}
          <p className="mt-2 px-2 text-[10px] text-muted">Development only. Not part of the build.</p>
        </div>
      )}
    </div>
  );
}
