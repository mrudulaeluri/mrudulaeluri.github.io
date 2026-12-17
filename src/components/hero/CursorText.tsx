"use client";

import { createContext, Fragment, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";

/** Lane hues cycle by letter index, so the effect reads as the site's lane colors. */
const LANE_IDS = ["ai", "ml", "fullstack", "backend", "dataeng", "datasci", "cloud", "systems", "quant"] as const;

/** Extra room around the spotlight layer so the circle is never cut flat at the text box edge. */
const SPOT_PAD = 120;

interface Entry {
  radius: number;
  letters: HTMLSpanElement[];
  /** Letter centres in document coordinates, [x0, y0, x1, y1, ...]. */
  pos: Float32Array;
  /** Last applied level per letter, 0 to 10, so unchanged letters are not touched. */
  level: Uint8Array;
  /** Optional word highlight: word elements, their boxes in document coordinates, and the lit one. */
  words?: HTMLSpanElement[];
  wordBox?: Float32Array;
  hotWord?: number;
  /** Spotlight hooks: called with the pointer in document coordinates, and after re-measuring. */
  onPointer?: (x: number, y: number, inside: boolean) => void;
  onMeasure?: () => void;
}

interface Field {
  register: (entry: Entry) => () => void;
}

const FieldContext = createContext<Field | null>(null);

function measure(entry: Entry) {
  const sx = window.scrollX;
  const sy = window.scrollY;
  entry.letters.forEach((el, i) => {
    const r = el.getBoundingClientRect();
    entry.pos[i * 2] = r.left + r.width / 2 + sx;
    entry.pos[i * 2 + 1] = r.top + r.height / 2 + sy;
  });
  if (entry.words && entry.wordBox) {
    const box = entry.wordBox;
    entry.words.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      box[i * 4] = r.left + sx;
      box[i * 4 + 1] = r.top + sy;
      box[i * 4 + 2] = r.right + sx;
      box[i * 4 + 3] = r.bottom + sy;
    });
  }
  entry.onMeasure?.();
}

/**
 * Hosts the cursor effects for any CursorText inside it. One pointer listener
 * on the host, one animation frame at a time, color changes only.
 * Off for coarse pointers and under reduced motion.
 */
export function CursorField({
  children,
  className,
  as: Tag = "section",
}: {
  children: ReactNode;
  className?: string;
  /** Host element. Use "div" when the field sits inside an existing section. */
  as?: "section" | "div";
}) {
  const ref = useRef<HTMLElement>(null);
  const entries = useRef(new Set<Entry>());
  const pointer = useRef({ x: 0, y: 0, inside: false });
  const raf = useRef<number | null>(null);

  const field = useMemo<Field>(
    () => ({
      register(entry) {
        entries.current.add(entry);
        measure(entry);
        return () => {
          entries.current.delete(entry);
        };
      },
    }),
    [],
  );

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const apply = () => {
      raf.current = null;
      const { x, y, inside } = pointer.current;
      for (const entry of entries.current) {
        entry.onPointer?.(x, y, inside);
        if (entry.words && entry.wordBox) {
          // Light up the word under the cursor, with a little slack around each word.
          const box = entry.wordBox;
          let hot = -1;
          if (inside) {
            for (let i = 0; i < entry.words.length; i++) {
              if (x >= box[i * 4] - 4 && x <= box[i * 4 + 2] + 4 && y >= box[i * 4 + 1] - 2 && y <= box[i * 4 + 3] + 2) {
                hot = i;
                break;
              }
            }
          }
          if (hot !== entry.hotWord) {
            if (entry.hotWord !== undefined && entry.hotWord >= 0) entry.words[entry.hotWord].classList.remove("is-hot");
            if (hot >= 0) entry.words[hot].classList.add("is-hot");
            entry.hotWord = hot;
          }
        }
        const { radius, letters, pos, level } = entry;
        for (let i = 0; i < letters.length; i++) {
          let next = 0;
          if (inside) {
            const d = Math.hypot(pos[i * 2] - x, pos[i * 2 + 1] - y);
            if (d < radius) {
              const k = d / radius;
              next = Math.round((1 - k * k) * 10);
            }
          }
          if (next === level[i]) continue;
          level[i] = next;
          const el = letters[i];
          if (next === 0) {
            el.style.transitionDuration = "350ms";
            el.style.color = "";
          } else {
            el.style.transitionDuration = "90ms";
            el.style.color = `color-mix(in oklab, var(--lane-${LANE_IDS[i % LANE_IDS.length]}) ${next * 9}%, currentColor)`;
          }
        }
      }
    };
    const schedule = () => {
      if (raf.current === null) raf.current = requestAnimationFrame(apply);
    };
    const onMove = (e: PointerEvent) => {
      pointer.current = { x: e.clientX + window.scrollX, y: e.clientY + window.scrollY, inside: true };
      schedule();
    };
    const onEnter = () => {
      for (const entry of entries.current) measure(entry);
    };
    const onLeave = () => {
      pointer.current.inside = false;
      schedule();
    };
    const remeasure = () => {
      for (const entry of entries.current) measure(entry);
      schedule();
    };

    let attached = false;
    const ro = new ResizeObserver(remeasure);
    const attach = () => {
      if (attached) return;
      attached = true;
      host.addEventListener("pointerenter", onEnter);
      host.addEventListener("pointermove", onMove, { passive: true });
      host.addEventListener("pointerleave", onLeave);
      window.addEventListener("resize", remeasure);
      ro.observe(host);
      document.fonts?.ready.then(remeasure);
    };
    const detach = () => {
      if (!attached) return;
      attached = false;
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", remeasure);
      ro.disconnect();
      if (raf.current !== null) cancelAnimationFrame(raf.current);
      raf.current = null;
      pointer.current.inside = false;
      apply();
    };
    const update = () => {
      if (fine.matches && !reduced.matches) attach();
      else detach();
    };
    update();
    fine.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      fine.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
      detach();
    };
  }, []);

  return (
    <FieldContext.Provider value={field}>
      <Tag ref={ref as React.RefObject<HTMLDivElement>} className={className}>
        {children}
      </Tag>
    </FieldContext.Provider>
  );
}

/**
 * Text split into words (never broken mid-word) and letters. Screen readers
 * get the plain string.
 *
 * Default mode: letters near the cursor take a lane hue.
 * Spotlight mode (the name): a circle follows the cursor. Inside it the
 * background fills with a lane color and the letters switch to the page
 * background color. It is a second, hidden copy of the text clipped to a
 * circle, so the letters line up exactly and nothing reflows.
 */
export function CursorText({
  as = "p",
  text,
  radius,
  className,
  stackWords = false,
  spotlight = false,
  autoplay = false,
  joinWords = false,
  boxOnly = false,
  label,
}: {
  as?: "h1" | "p";
  text: string;
  radius: number;
  className?: string;
  /** Put each word on its own line from the lg breakpoint (used for the name). */
  stackWords?: boolean;
  /** Use the circular spotlight instead of per-letter color. */
  spotlight?: boolean;
  /** Walk the word highlight across the text on its own, one word at a time, until the cursor takes over. */
  autoplay?: boolean;
  /** Render the words with no space between them, so parts of one string can be styled apart (the contact address). */
  joinWords?: boolean;
  /** With autoplay: move only the marker box from word to word and leave the letters their own color. */
  boxOnly?: boolean;
  /** Plain string for screen readers when it differs from `text`. */
  label?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const spotRef = useRef<HTMLSpanElement>(null);
  const field = useContext(FieldContext);

  useEffect(() => {
    const host = ref.current;
    if (!field || !host) return;
    const letters = Array.from(host.querySelectorAll<HTMLSpanElement>(".cletter"));

    if (!spotlight) {
      const words = Array.from(host.querySelectorAll<HTMLSpanElement>(".cword"));
      if (!autoplay) {
        return field.register({
          radius,
          letters,
          pos: new Float32Array(letters.length * 2),
          level: new Uint8Array(letters.length),
          words,
          wordBox: new Float32Array(words.length * 4),
          hotWord: -1,
        });
      }

      // Autoplay: light one word at a time (marker plus lane-colored letters), left to right,
      // then rest and loop. The cursor takes over while it is near the line.
      const wordLetters = words.map((w) => Array.from(w.querySelectorAll<HTMLSpanElement>(".cletter")));
      const firstIndex: number[] = [];
      wordLetters.reduce((n, ls) => (firstIndex.push(n), n + ls.length), 0);
      const box = { left: 0, top: 0, right: 0, bottom: 0 };
      let current = -1;
      let step = 0;
      let timer: number | null = null;
      let cursorNear = false;
      let onScreen = true;
      const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");

      const clearWord = (i: number) => {
        if (i < 0) return;
        words[i].classList.remove("is-auto");
        for (const el of wordLetters[i]) {
          el.style.transitionDuration = "350ms";
          el.style.color = "";
        }
      };
      const lightWord = (i: number) => {
        words[i].classList.add("is-auto");
        if (boxOnly) return;
        wordLetters[i].forEach((el, k) => {
          el.style.transitionDuration = "220ms";
          el.style.color = `var(--lane-${LANE_IDS[(firstIndex[i] + k) % LANE_IDS.length]})`;
        });
      };
      const stop = () => {
        if (timer !== null) window.clearTimeout(timer);
        timer = null;
        clearWord(current);
        current = -1;
      };
      const tick = () => {
        timer = null;
        clearWord(current);
        if (step < words.length) {
          current = step;
          lightWord(current);
          step += 1;
          timer = window.setTimeout(tick, 620);
        } else {
          // Rest with nothing lit, then start again from the first word.
          current = -1;
          step = 0;
          timer = window.setTimeout(tick, 1400);
        }
      };
      const sync = () => {
        const run = onScreen && !cursorNear && !reducedMq.matches && document.visibilityState === "visible";
        if (run && timer === null) timer = window.setTimeout(tick, current < 0 ? 500 : 0);
        if (!run && timer !== null) stop();
      };

      const io = new IntersectionObserver(([e]) => {
        onScreen = e.isIntersecting;
        sync();
      });
      io.observe(host);
      document.addEventListener("visibilitychange", sync);
      reducedMq.addEventListener("change", sync);

      const unregister = field.register({
        radius,
        letters,
        pos: new Float32Array(letters.length * 2),
        level: new Uint8Array(letters.length),
        words,
        wordBox: new Float32Array(words.length * 4),
        hotWord: -1,
        onMeasure() {
          const r = host.getBoundingClientRect();
          box.left = r.left + window.scrollX;
          box.top = r.top + window.scrollY;
          box.right = r.right + window.scrollX;
          box.bottom = r.bottom + window.scrollY;
        },
        onPointer(x, y, inside) {
          const near = inside && x > box.left - 40 && x < box.right + 40 && y > box.top - 40 && y < box.bottom + 40;
          if (near !== cursorNear) {
            cursorNear = near;
            if (near) stop();
            else step = 0;
            sync();
          }
        },
      });
      sync();
      return () => {
        unregister();
        stop();
        io.disconnect();
        document.removeEventListener("visibilitychange", sync);
        reducedMq.removeEventListener("change", sync);
      };
    }

    const overlay = spotRef.current;
    if (!overlay) return;
    const pos = new Float32Array(letters.length * 2);
    // scale: screen pixels per CSS pixel of the host, below 1 when the page is zoomed out.
    const box = { left: 0, top: 0, width: 0, height: 0, scale: 1 };
    const cur = { x: 0, y: 0, r: 0 };
    const target = { x: 0, y: 0, r: 0 };
    let lane = -1;
    let frame: number | null = null;

    const paint = () => {
      overlay.style.clipPath = `circle(${cur.r.toFixed(1)}px at ${(cur.x + SPOT_PAD).toFixed(1)}px ${(cur.y + SPOT_PAD).toFixed(1)}px)`;
    };
    const tick = () => {
      frame = null;
      cur.x += (target.x - cur.x) * 0.35;
      cur.y += (target.y - cur.y) * 0.35;
      cur.r += (target.r - cur.r) * 0.2;
      const settled =
        Math.abs(target.r - cur.r) < 0.4 && Math.abs(target.x - cur.x) < 0.4 && Math.abs(target.y - cur.y) < 0.4;
      if (settled) Object.assign(cur, target);
      paint();
      if (!settled) frame = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (frame === null) frame = requestAnimationFrame(tick);
    };

    const unregister = field.register({
      radius,
      letters: [],
      pos: new Float32Array(0),
      level: new Uint8Array(0),
      onMeasure() {
        const r = host.getBoundingClientRect();
        box.left = r.left + window.scrollX;
        box.top = r.top + window.scrollY;
        box.width = r.width;
        box.height = r.height;
        box.scale = r.width / (host.offsetWidth || r.width) || 1;
        letters.forEach((el, i) => {
          const lr = el.getBoundingClientRect();
          pos[i * 2] = lr.left + lr.width / 2 + window.scrollX;
          pos[i * 2 + 1] = lr.top + lr.height / 2 + window.scrollY;
        });
      },
      onPointer(x, y, inside) {
        const lx = x - box.left;
        const ly = y - box.top;
        const near = inside && lx > -16 && ly > -16 && lx < box.width + 16 && ly < box.height + 16;
        target.r = near ? radius : 0;
        if (near) {
          // Grow from the cursor rather than sliding in from the last position.
          if (cur.r < 1) {
            cur.x = lx / box.scale;
            cur.y = ly / box.scale;
          }
          target.x = lx / box.scale;
          target.y = ly / box.scale;
          // The circle takes the hue of the nearest letter, so it cycles through the lanes as it moves.
          let best = 0;
          let bestD = Infinity;
          for (let i = 0; i < letters.length; i++) {
            const d = Math.hypot(pos[i * 2] - x, pos[i * 2 + 1] - y);
            if (d < bestD) {
              bestD = d;
              best = i;
            }
          }
          const next = best % LANE_IDS.length;
          if (next !== lane) {
            lane = next;
            overlay.style.backgroundColor = `var(--lane-${LANE_IDS[next]})`;
          }
        }
        kick();
      },
    });
    return () => {
      unregister();
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [field, radius, spotlight, autoplay, text]);

  const words = text.split(" ");
  const renderBody = (withLetters: boolean) => {
    let index = 0;
    return words.map((word, wi) => (
      <Fragment key={wi}>
        {wi > 0 && !joinWords && " "}
        {wi > 0 && stackWords && <br className="hidden lg:block" aria-hidden="true" />}
        <span
          className="cword"
          style={withLetters && !boxOnly ? ({ "--wl": `var(--lane-${LANE_IDS[wi % LANE_IDS.length]})` } as React.CSSProperties) : undefined}
        >
          {Array.from(word).map((ch) => {
            const i = index++;
            return (
              <span key={i} className={withLetters ? "cletter" : undefined}>
                {ch}
              </span>
            );
          })}
        </span>
      </Fragment>
    ));
  };

  if (as === "h1") {
    return (
      <h1
        ref={ref as React.RefObject<HTMLHeadingElement>}
        className={`${className ?? ""}${spotlight ? " relative" : ""}`}
        aria-label={text}
      >
        <span aria-hidden="true">{renderBody(true)}</span>
        {spotlight && (
          <span ref={spotRef} className="name-spot" aria-hidden="true" style={{ padding: SPOT_PAD, inset: -SPOT_PAD }}>
            {renderBody(false)}
          </span>
        )}
      </h1>
    );
  }
  return (
    <p ref={ref as React.RefObject<HTMLParagraphElement>} className={className}>
      <span className="sr-only select-none">{label ?? text}</span>
      <span aria-hidden="true">{renderBody(true)}</span>
    </p>
  );
}
