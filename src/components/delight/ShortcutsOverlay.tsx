"use client";

import { useEffect, useRef } from "react";
import { useUI } from "@/components/providers/UIProvider";

const rows: [string, string][] = [
  ["Ctrl K  /  Cmd K", "Search"],
  ["/", "Search"],
  ["?", "This overlay"],
  ["T", "Toggle theme"],
  ["R", "30-second view"],
  ["Esc", "Close dialogs"],
  ["type  h i r e", "Something nice happens"],
];

export function ShortcutsOverlay() {
  const { shortcutsOpen, setShortcutsOpen } = useUI();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (shortcutsOpen) requestAnimationFrame(() => closeRef.current?.focus());
  }, [shortcutsOpen]);

  if (!shortcutsOpen) return null;
  const close = () => setShortcutsOpen(false);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[rgba(0,0,0,0.45)] p-4 backdrop-blur-sm" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
        className="card w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === "Escape" && close()}
      >
        <div className="flex items-center justify-between">
          <h2 id="shortcuts-title" className="text-lg font-bold">
            Keyboard shortcuts
          </h2>
          <button ref={closeRef} type="button" className="chip" onClick={close}>
            close
          </button>
        </div>
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="contents">
              <dt>
                <kbd className="rounded border border-line bg-surface px-2 py-1 font-mono text-xs">{k}</kbd>
              </dt>
              <dd className="self-center text-muted">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
