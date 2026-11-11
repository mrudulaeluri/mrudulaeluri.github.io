"use client";

import { useUI } from "@/components/providers/UIProvider";

export function Toast() {
  const { toastMessage } = useUI();
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center px-4"
    >
      {toastMessage && (
        <div className="toast card flex items-center gap-2 px-4 py-2.5 font-mono text-sm">
          <span className="h-2 w-2 rounded-full bg-good" aria-hidden="true" />
          {toastMessage}
        </div>
      )}
    </div>
  );
}
