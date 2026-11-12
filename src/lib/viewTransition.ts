import { flushSync } from "react-dom";

/**
 * Runs a state update inside a native View Transition when the browser supports
 * it and the user has not asked for reduced motion. Elements with a
 * view-transition-name morph between their old and new positions, which is how
 * the project grid animates when a filter changes without any per-card JS.
 */
export function withViewTransition(update: () => void) {
  if (typeof document === "undefined") return update();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (reduced || typeof doc.startViewTransition !== "function") return update();
  doc.startViewTransition(() => flushSync(update));
}
