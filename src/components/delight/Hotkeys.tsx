"use client";

import { useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { site } from "@/data/site";
import { useUI } from "@/components/providers/UIProvider";

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
}

/** Global keyboard handling: palette, shortcuts, theme, recruiter view, and the "hire" easter egg. */
export function Hotkeys() {
  const ui = useUI();
  const router = useRouter();
  const pathname = usePathname();
  const buffer = useRef("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ui.setPaletteOpen(!ui.paletteOpen);
        return;
      }
      if (e.key === "Escape") {
        ui.setPaletteOpen(false);
        ui.setShortcutsOpen(false);
        return;
      }
      if (isTyping(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "?") {
        e.preventDefault();
        ui.setShortcutsOpen(!ui.shortcutsOpen);
        return;
      }
      if (ui.paletteOpen || ui.shortcutsOpen) return;
      if (e.key === "/") {
        e.preventDefault();
        ui.setPaletteOpen(true);
        return;
      }
      if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
        buffer.current = (buffer.current + e.key.toLowerCase()).slice(-4);
        if (buffer.current === "hire") {
          buffer.current = "";
          if (pathname !== "/") {
            ui.setRecruiterMode(false);
            router.push("/#contact");
          } else ui.goToSection("contact");
          window.setTimeout(() => ui.celebrate(), 350);
          return;
        }
      }
      if (e.key.toLowerCase() === "t") ui.toggleTheme();
      if (e.key.toLowerCase() === "r") {
        if (pathname !== "/") router.push("/");
        ui.setRecruiterMode(!ui.recruiterMode);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ui, router, pathname]);

  // A friendly note for anyone who opens devtools.
  useEffect(() => {
    const shown = (window as unknown as { __meConsole?: boolean }).__meConsole;
    if (shown) return;
    (window as unknown as { __meConsole?: boolean }).__meConsole = true;
    console.log(
      "%c Mrudula Eluri %c systems map v1 ",
      "background:#22d3ee;color:#061018;font-weight:700;padding:4px 8px;border-radius:6px 0 0 6px;font-family:monospace",
      "background:#0c1322;color:#e6edf7;padding:4px 8px;border-radius:0 6px 6px 0;font-family:monospace",
    );
    console.log(
      `%cHi. If you are reading this, you probably like looking under the hood too.\nThe code is at ${site.github}/portfolio and the rest of the work is at ${site.github}.\nTip: press ? for shortcuts, or type "hire".`,
      "color:#9aa9c0;font-family:monospace;line-height:1.6",
    );
  }, []);

  return null;
}
