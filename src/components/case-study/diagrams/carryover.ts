import type { HandSpec, Layout } from "../HandDiagram";

/**
 * Carryover: simulate.py writes events.csv. data_io.py hands only the weeks before the one
 * being viewed to detect.py, which feeds fade.py and its rules (Rule 2, Rule 3 and the
 * missing-step response). Their help level per step reaches the demo and staff pages.
 * learn.py scores the same event log into scores.json. Filled header strips mark my part.
 */

const desktop: Layout = (() => {
  const rules = [460, 650, 840];
  const rc = rules.map((x) => x + 85);
  return {
    label: 14,
    w: 1044,
    h: 610,
    top: 18,
    frame: { x: 440, y: 170, w: 590, h: 300 },
    frameLabels: [
      { x: 458, y: 194, lines: ["help-fading rules"], mono: true, of: ["frame"] },
      { x: 750, y: 194, lines: ["filled = my part"], mono: true, lane: true, anchor: "end", of: ["frame"] },
    ],
    boxes: [
      { id: "sim", x: 20, y: 40, w: 170, h: 86, look: "strip", detail: ["19 residents", "fixed seed"] },
      { id: "events", x: 240, y: 40, w: 160, h: 68, look: "tint", title: ["events.csv"] },
      { id: "dataio", x: 520, y: 40, w: 180, h: 68, look: "strip", detail: ["load_events(week)"] },
      { id: "detect", x: 780, y: 40, w: 180, h: 86, look: "strip", detail: ["team", "last 2 sessions"] },
      { id: "fade", x: 770, y: 200, w: 220, h: 68, look: "strip", detail: ["shared · help per step"] },
      { id: "r2", x: rules[0], y: 330, w: 170, h: 86, look: "key", detail: ["mine", "asks before less"] },
      { id: "r3", x: rules[1], y: 330, w: 170, h: 86, look: "key", detail: ["mine", "breaks down, trims"] },
      { id: "miss", x: rules[2], y: 330, w: 170, h: 86, look: "key", title: ["Missing step"], detail: ["mine", "exactly +1 level"] },
      { id: "learn", x: 230, y: 250, w: 180, h: 86, look: "key", detail: ["mine", "person + group"] },
      { id: "demo", x: 700, y: 520, w: 200, h: 68, look: "strip", detail: ["team · week slider"] },
    ],
    wires: [
      { id: "sim-events", d: "M 190 74 H 240", kind: "ink" },
      { id: "events-dataio", d: "M 400 74 H 520", kind: "lane" },
      { id: "dataio-detect", d: "M 700 74 H 780", kind: "ink" },
      { id: "detect-fade", d: "M 870 126 V 200", kind: "ink" },
      ...rc.map((c, i) => ({ id: `fade-${["r2", "r3", "miss"][i]}`, d: `M 880 268 V 300 H ${c} V 330`, kind: "ink" as const })),
      ...rc.map((c, i) => ({ id: `${["r2", "r3", "miss"][i]}-demo`, d: `M ${c} 416 V 445 H 800 V 520`, kind: "lane" as const })),
      { id: "events-learn", d: "M 320 108 V 250", kind: "ink" },
      { id: "learn-scores", d: "M 320 336 V 390", kind: "ink" },
    ],
    labels: [
      { x: 460, y: 64, lines: ["weeks < N only"], anchor: "middle", lane: true, of: ["events-dataio"] },
      { x: 812, y: 500, lines: ["help level per step"], lane: true, of: ["r2-demo", "r3-demo", "miss-demo"] },
      { x: 320, y: 412, lines: ["scores.json"], anchor: "middle", mono: true, of: ["learn-scores"] },
      { x: 320, y: 430, lines: ["reported, not used to pick help"], anchor: "middle", of: ["learn-scores"] },
      { x: 332, y: 186, lines: ["the same log"], of: ["events-learn"] },
    ],
  };
})();

const mobile: Layout = (() => {
  const A = 12;
  const B = 188;
  const W = 150;
  return {
    label: 13,
    w: 350,
    h: 868,
    top: 10,
    frame: { x: 2, y: 470, w: 346, h: 250 },
    frameLabels: [
      { x: 122, y: 490, lines: ["fading rules"], mono: true, of: ["frame"] },
      { x: 338, y: 490, lines: ["filled = mine"], mono: true, lane: true, anchor: "end", of: ["frame"] },
    ],
    boxes: [
      { id: "sim", x: 10, y: 20, w: 200, h: 86, look: "strip", detail: ["19 residents", "fixed seed"] },
      { id: "events", x: 10, y: 150, w: 200, h: 68, look: "tint", title: ["events.csv"] },
      { id: "learn", x: 226, y: 260, w: 114, h: 86, look: "key", detail: ["mine", "blended scores"] },
      { id: "dataio", x: 10, y: 260, w: 200, h: 68, look: "strip", detail: ["load_events(week)"] },
      { id: "detect", x: 10, y: 370, w: 200, h: 68, look: "strip", detail: ["team · 2 sessions"] },
      { id: "fade", x: A, y: 500, w: W, h: 68, look: "strip", detail: ["shared"] },
      { id: "r2", x: B, y: 500, w: W, h: 86, look: "key", detail: ["mine", "asks before less"] },
      { id: "r3", x: A, y: 620, w: W, h: 86, look: "key", detail: ["mine", "breaks down, trims"] },
      { id: "miss", x: B, y: 620, w: W, h: 86, look: "key", title: ["Missing step"], detail: ["mine", "exactly +1 level"] },
      { id: "demo", x: 10, y: 780, w: 220, h: 68, look: "strip", detail: ["team · week slider"] },
    ],
    wires: [
      { id: "sim-events", d: "M 110 106 V 150", kind: "ink" },
      { id: "events-dataio", d: "M 110 218 V 260", kind: "lane" },
      { id: "events-learn", d: "M 210 184 H 283 V 260", kind: "ink" },
      { id: "learn-scores", d: "M 283 346 V 380", kind: "ink" },
      { id: "dataio-detect", d: "M 110 328 V 370", kind: "ink" },
      { id: "detect-fade", d: "M 110 438 V 500", kind: "ink" },
      { id: "fade-r2", d: `M ${A + W} 534 H ${B}`, kind: "ink" },
      { id: "fade-r3", d: `M ${A + W / 2} 568 V 620`, kind: "ink" },
      { id: "fade-miss", d: `M 120 568 V 596 H ${B + W / 2} V 620`, kind: "ink" },
      { id: "r2-demo", d: `M ${B + W} 543 H 344 V 750 H 120 V 780`, kind: "lane" },
      { id: "r3-demo", d: `M ${A + W / 2} 706 V 750 H 120 V 780`, kind: "lane" },
      { id: "miss-demo", d: `M ${B + W / 2} 706 V 750 H 120 V 780`, kind: "lane" },
    ],
    labels: [
      { x: 122, y: 244, lines: ["weeks < N only"], lane: true, of: ["events-dataio"] },
      { x: 283, y: 398, lines: ["scores.json"], anchor: "middle", mono: true, of: ["learn-scores"] },
      { x: 132, y: 772, lines: ["help level per step"], lane: true, of: ["r2-demo", "r3-demo", "miss-demo"] },
    ],
  };
})();

const RULES = ["r2", "r3", "miss"];

const lights: Record<string, string[]> = {
  sim: ["sim", "events", "sim-events"],
  events: ["events", "sim", "dataio", "learn", "sim-events", "events-dataio", "events-learn"],
  dataio: ["dataio", "events", "detect", "events-dataio", "dataio-detect"],
  detect: ["detect", "dataio", "fade", "dataio-detect", "detect-fade"],
  fade: ["fade", "detect", ...RULES, "detect-fade", ...RULES.map((r) => `fade-${r}`), "frame"],
  ...Object.fromEntries(RULES.map((r) => [r, [r, "fade", "demo", `fade-${r}`, `${r}-demo`]])),
  learn: ["learn", "events", "events-learn", "learn-scores"],
  demo: ["demo", ...RULES, ...RULES.map((r) => `${r}-demo`)],
};

export const carryover: HandSpec = {
  desktop,
  mobile,
  lights,
  ariaLabel:
    "Architecture diagram. simulate.py writes events.csv. data_io.py reads only the weeks before the one being viewed and passes them to detect.py, which feeds fade.py. fade.py applies Rule 2, Rule 3 and the missing-step response, and their help level for each step reaches the resident app and the demo and staff pages. learn.py scores the same event log into scores.json, which is reported but not used to pick help. Hover or tap a component to see why it is there.",
};
