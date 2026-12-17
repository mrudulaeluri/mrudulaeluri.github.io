import type { HandSpec, Layout } from "../HandDiagram";

/**
 * Freebie Radar and Student Agents. On the left, the Skill runs inside Cubbie, reads the
 * SunDevilCentral calendar (plus college pages, email and Canvas) and dedupes what it finds.
 * Those finds reach the student's agent as fixed listings. Inside Student Agents, a .edu identity
 * and two-sided consent gate the message bus, the only path to a friend's agent. The bus writes
 * every message to the audit log, which the web app streams. The agent calls the LLM layer,
 * the network guard and source trust.
 */

const desktop: Layout = {
  label: 14,
  w: 1044,
  h: 712,
  top: 18,
  frame: { x: 280, y: 20, w: 754, h: 682 },
  frameLabels: [{ x: 296, y: 690, lines: ["Student Agents · on Render"], mono: true, of: ["frame"] }],
  boxes: [
    { id: "skill", x: 20, y: 70, w: 230, h: 86, look: "key", detail: ["in Cubbie, over iMessage", "no backend, no keys"] },
    { id: "sdc", x: 20, y: 220, w: 230, h: 86, look: "strip", detail: ["~5,000 public events", "food in the text"] },
    { id: "dedupe", x: 20, y: 350, w: 230, h: 68, look: "strip", detail: ["sorted by date"] },
    { id: "guard", x: 20, y: 470, w: 230, h: 86, look: "strip", detail: ["https, public IPs only", "checked at connect"] },
    { id: "trust", x: 20, y: 600, w: 230, h: 86, look: "strip", detail: ["moves with verifier votes", "< 0.30 never relayed"] },
    { id: "edu", x: 300, y: 40, w: 190, h: 86, look: "strip", detail: ["6-digit code", "10 min · 5 tries"] },
    { id: "agent", node: "features", x: 300, y: 250, w: 190, h: 104, look: "strip", title: ["Student's agent"], detail: ["Opportunity Relay", "Dead-Link Detective", "Freebie Squad"] },
    { id: "llm", x: 360, y: 460, w: 170, h: 86, look: "strip", detail: ["fit · link open?", "rules fallback"] },
    { id: "consent", x: 540, y: 40, w: 200, h: 86, look: "strip", detail: ["both must accept", "deny is silent"] },
    { id: "bus", x: 540, y: 250, w: 200, h: 104, look: "key", detail: ["connection · HMAC", "replay · hop limit", "rates · permissions"] },
    { id: "audit", x: 540, y: 440, w: 200, h: 68, look: "tint" },
    { id: "schemas", x: 800, y: 40, w: 220, h: 86, look: "strip", detail: ["fixed, minimal fields", "per message type"] },
    { id: "friend", node: "features", x: 800, y: 250, w: 220, h: 104, look: "strip", title: ["Friend's agent"], detail: ["same features", "own student decides"] },
    { id: "web", x: 800, y: 430, w: 220, h: 86, look: "strip", detail: ["websocket message log", "three-phone demo"] },
  ],
  wires: [
    { id: "cubbie-skill", d: "M 135 46 V 70", kind: "lane" },
    { id: "skill-sdc", d: "M 135 156 V 220", kind: "ink" },
    { id: "sdc-dedupe", d: "M 135 306 V 350", kind: "ink" },
    { id: "dedupe-agent", d: "M 250 384 H 265 V 290 H 300", kind: "lane" },
    { id: "agent-guard", d: "M 310 354 V 445 H 135 V 470", kind: "ink" },
    { id: "agent-trust", d: "M 330 354 V 643 H 250", kind: "ink" },
    { id: "agent-llm", d: "M 445 354 V 460", kind: "ink" },
    { id: "edu-consent", d: "M 490 83 H 540", kind: "ink" },
    { id: "consent-bus", d: "M 640 126 V 250", kind: "ink" },
    { id: "schemas-bus", d: "M 910 126 V 190 H 700 V 250", kind: "dashed" },
    { id: "agent-bus", d: "M 490 302 H 540", kind: "lane" },
    { id: "bus-friend", d: "M 740 302 H 800", kind: "lane" },
    { id: "bus-audit", d: "M 640 354 V 440", kind: "ink" },
    { id: "audit-web", d: "M 740 474 H 800", kind: "ink" },
  ],
  labels: [
    { x: 135, y: 38, lines: ["student texts Cubbie"], anchor: "middle", lane: true, of: ["cubbie-skill"] },
    { x: 147, y: 184, lines: ["+ 14 colleges", "+ email, Canvas"], of: ["skill-sdc"] },
    { x: 300, y: 236, lines: ["fixed listing schema"], lane: true, of: ["dedupe-agent"] },
    { x: 222, y: 438, lines: ["link checks"], anchor: "end", of: ["agent-guard"] },
    { x: 342, y: 600, lines: ["Dead-Link", "Detective votes"], of: ["agent-trust"] },
    { x: 457, y: 412, lines: ["fit + verify"], of: ["agent-llm"] },
    { x: 628, y: 190, lines: ["at send time"], anchor: "end", lane: true, of: ["consent-bus"] },
    { x: 752, y: 218, lines: ["only on an active", "connection"], lane: true, of: ["bus-friend"] },
    { x: 652, y: 392, lines: ["every message", "+ its reason"], of: ["bus-audit"] },
  ],
};

const R = 262;
const RW = 82;
const RC = R + RW / 2;

const mobile: Layout = {
  label: 13,
  w: 350,
  h: 860,
  top: 10,
  frame: { x: 2, y: 368, w: 346, h: 470 },
  frameLabels: [{ x: 16, y: 826, lines: ["Student Agents"], mono: true, of: ["frame"] }],
  boxes: [
    { id: "skill", x: 10, y: 20, w: 240, h: 86, look: "key", detail: ["in Cubbie, over iMessage", "no backend, no keys"] },
    { id: "sdc", x: 10, y: 140, w: 240, h: 86, look: "strip", detail: ["~5,000 events", "+ colleges, email, Canvas"] },
    { id: "dedupe", x: 10, y: 260, w: 240, h: 68, look: "strip", detail: ["sorted by date"] },
    { id: "agent", node: "features", x: 10, y: 380, w: 240, h: 120, look: "strip", title: ["Student's agent"], detail: ["Opportunity Relay", "Dead-Link Detective", "Freebie Squad"] },
    { id: "llm", x: R, y: 380, w: RW, h: 36, look: "plain", title: ["LLM"] },
    { id: "guard", x: R, y: 422, w: RW, h: 36, look: "plain", title: ["Guard"] },
    { id: "trust", x: R, y: 464, w: RW, h: 36, look: "plain", title: ["Trust"] },
    { id: "bus", x: 10, y: 560, w: 240, h: 104, look: "key", detail: ["connection · HMAC · replay", "hops · rates · permissions"] },
    { id: "edu", x: R, y: 526, w: RW, h: 36, look: "plain", title: [".edu"] },
    { id: "consent", x: R, y: 576, w: RW, h: 36, look: "plain", title: ["Consent"] },
    { id: "schemas", x: R, y: 624, w: RW, h: 36, look: "plain", title: ["Schema"] },
    { id: "friend", node: "features", x: 10, y: 720, w: 200, h: 68, look: "strip", title: ["Friend's agent"], detail: ["own student decides"] },
    { id: "audit", x: R, y: 704, w: RW, h: 36, look: "tint", title: ["Audit"] },
    { id: "web", x: R, y: 766, w: RW, h: 36, look: "plain", title: ["Web app"] },
  ],
  wires: [
    { id: "skill-sdc", d: "M 130 106 V 140", kind: "ink" },
    { id: "sdc-dedupe", d: "M 130 226 V 260", kind: "ink" },
    { id: "dedupe-agent", d: "M 130 328 V 380", kind: "lane" },
    { id: "agent-llm", d: `M 250 398 H ${R}`, kind: "ink" },
    { id: "agent-guard", d: `M 250 440 H ${R}`, kind: "ink" },
    { id: "agent-trust", d: `M 250 482 H ${R}`, kind: "ink" },
    { id: "agent-bus", d: "M 130 500 V 560", kind: "lane" },
    { id: "edu-consent", d: `M ${RC} 562 V 576`, kind: "ink" },
    { id: "consent-bus", d: `M ${R} 594 H 250`, kind: "ink" },
    { id: "schemas-bus", d: `M ${R} 642 H 250`, kind: "dashed" },
    { id: "bus-friend", d: "M 110 664 V 720", kind: "lane" },
    { id: "bus-audit", d: `M 230 664 V 722 H ${R}`, kind: "ink" },
    { id: "audit-web", d: `M ${RC} 740 V 766`, kind: "ink" },
  ],
  labels: [
    { x: 142, y: 352, lines: ["fixed listing schema"], lane: true, of: ["dedupe-agent"] },
    { x: 122, y: 700, lines: ["active only"], lane: true, of: ["bus-friend"] },
  ],
};

const lights: Record<string, string[]> = {
  skill: ["skill", "sdc", "cubbie-skill", "skill-sdc"],
  sdc: ["sdc", "skill", "dedupe", "skill-sdc", "sdc-dedupe"],
  dedupe: ["dedupe", "sdc", "agent", "sdc-dedupe", "dedupe-agent"],
  edu: ["edu", "consent", "edu-consent"],
  consent: ["consent", "edu", "bus", "edu-consent", "consent-bus"],
  bus: ["bus", "consent", "agent", "friend", "audit", "schemas", "consent-bus", "agent-bus", "bus-friend", "bus-audit", "schemas-bus"],
  audit: ["audit", "bus", "web", "bus-audit", "audit-web"],
  schemas: ["schemas", "bus", "schemas-bus"],
  llm: ["llm", "agent", "agent-llm"],
  guard: ["guard", "agent", "agent-guard"],
  trust: ["trust", "agent", "agent-trust"],
  agent: ["agent", "dedupe", "bus", "llm", "guard", "trust", "dedupe-agent", "agent-bus", "agent-llm", "agent-guard", "agent-trust"],
  friend: ["friend", "bus", "agent", "agent-bus", "bus-friend"],
  web: ["web", "audit", "audit-web", "frame"],
};

export const freebie: HandSpec = {
  desktop,
  mobile,
  lights,
  ariaLabel:
    "Architecture diagram. A student texts Cubbie, which runs the Freebie Radar Skill. The Skill reads the SunDevilCentral calendar, 14 college sites, email and Canvas, and dedupes what it finds. Those finds reach the student's agent as a fixed listing schema. In Student Agents, a .edu identity leads to consent connections, which the message bus checks at send time. The student's agent reaches a friend's agent only through the bus, and only on an active connection. Strict schemas fix each message's fields. The bus writes every message to the audit log, which the FastAPI web app streams. The agent uses the LLM layer for fit and verification, the network guard for link checks, and source trust for Dead-Link Detective votes. Hover or tap a component to see why it is there.",
};
