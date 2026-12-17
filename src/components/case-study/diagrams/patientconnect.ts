import type { HandSpec, Layout } from "../HandDiagram";

/**
 * PatientConnect360: the web app calls the Express API with an httpOnly cookie. Every request
 * passes the rate limiter, the token helper and the role and patient-access checks before a
 * route handler reaches Prisma and PostgreSQL, Twilio Verify, SendGrid or Azure Blob. The visit
 * reminder job uses SendGrid and Twilio. The access matrix tests call every route as every role,
 * and Docker Compose brings the stack up from a fresh clone.
 */

const desktop: Layout = {
  label: 14,
  w: 1044,
  h: 590,
  top: 18,
  frame: { x: 300, y: 20, w: 724, h: 256 },
  frameLabels: [{ x: 316, y: 264, lines: ["every request, in order"], mono: true, of: ["frame"] }],
  boxes: [
    { id: "web", x: 20, y: 40, w: 200, h: 86, look: "strip", title: ["Web app"], detail: ["React 19 · TypeScript", "4 dashboards"] },
    { id: "api", x: 320, y: 40, w: 200, h: 86, look: "key", detail: ["130 routes", "generic errors, 404s"] },
    { id: "rate", x: 570, y: 40, w: 200, h: 86, look: "strip", detail: ["login, codes, resets", "invitations"] },
    { id: "token", x: 820, y: 40, w: 190, h: 86, look: "strip", detail: ["HS256 · httpOnly", "32+ char secret"] },
    { id: "access", x: 820, y: 170, w: 190, h: 86, look: "key", title: ["Access checks"], detail: ["role + patient link", "+ consent"] },
    { id: "matrix", x: 20, y: 200, w: 240, h: 70, look: "dashed", title: ["Access matrix tests", "130 routes × 5 roles"] },
    { id: "docker", x: 20, y: 350, w: 240, h: 70, look: "dashed", title: ["Docker Compose", "fresh clone, no keys"] },
    { id: "prisma", x: 320, y: 350, w: 180, h: 86, look: "strip", title: ["Prisma + PostgreSQL"], detail: ["37 models", "24 migrations"] },
    { id: "twilio", x: 520, y: 350, w: 160, h: 86, look: "strip", detail: ["one-time codes", "locks after 3"] },
    { id: "sendgrid", x: 700, y: 350, w: 146, h: 86, look: "strip", detail: ["reminders, invites,", "resets"] },
    { id: "blob", x: 862, y: 350, w: 162, h: 86, look: "strip", detail: ["short-lived links", "15 MB, type checked"] },
    { id: "job", x: 600, y: 500, w: 200, h: 68, look: "strip", title: ["Visit reminder job"], detail: ["upcoming visits"] },
  ],
  wires: [
    { id: "web-api", d: "M 220 83 H 320", kind: "lane" },
    { id: "api-rate", d: "M 520 83 H 570", kind: "ink" },
    { id: "rate-token", d: "M 770 83 H 820", kind: "ink" },
    { id: "token-access", d: "M 915 126 V 170", kind: "ink" },
    { id: "access-prisma", d: "M 820 213 H 410 V 350", kind: "lane" },
    { id: "access-twilio", d: "M 820 213 H 600 V 350", kind: "lane" },
    { id: "access-sendgrid", d: "M 820 213 H 773 V 350", kind: "lane" },
    { id: "access-blob", d: "M 943 256 V 350", kind: "lane" },
    { id: "job-twilio", d: "M 700 500 V 470 H 600 V 436", kind: "ink" },
    { id: "job-sendgrid", d: "M 700 500 V 470 H 773 V 436", kind: "ink" },
    { id: "matrix-api", d: "M 260 235 H 370 V 126", kind: "dashed" },
  ],
  labels: [
    { x: 270, y: 64, lines: ["httpOnly", "cookie"], anchor: "middle", lane: true, of: ["web-api"] },
    { x: 600, y: 204, lines: ["route handlers"], anchor: "middle", lane: true, of: ["access-prisma", "access-twilio", "access-sendgrid", "access-blob"] },
    { x: 140, y: 296, lines: ["every route, every role"], anchor: "middle", of: ["matrix-api"] },
  ],
};

const mobile: Layout = {
  label: 13,
  w: 350,
  h: 1030,
  top: 10,
  frame: { x: 2, y: 136, w: 346, h: 430 },
  frameLabels: [{ x: 340, y: 556, lines: ["every request"], mono: true, anchor: "end", of: ["frame"] }],
  boxes: [
    { id: "web", x: 10, y: 20, w: 220, h: 86, look: "strip", title: ["Web app"], detail: ["React 19 · TypeScript", "4 dashboards"] },
    { id: "api", x: 10, y: 150, w: 220, h: 68, look: "key", detail: ["130 routes"] },
    { id: "matrix", x: 244, y: 150, w: 98, h: 68, look: "dashed", title: ["Matrix", "tests"] },
    { id: "rate", x: 10, y: 250, w: 220, h: 68, look: "strip", detail: ["every sign-in path"] },
    { id: "token", x: 10, y: 350, w: 220, h: 68, look: "strip", detail: ["HS256 only"] },
    { id: "access", x: 10, y: 450, w: 220, h: 86, look: "key", title: ["Access checks"], detail: ["role + patient link", "+ consent"] },
    { id: "prisma", x: 10, y: 620, w: 160, h: 68, look: "tint", title: ["Prisma + Postgres"] },
    { id: "blob", x: 180, y: 620, w: 160, h: 68, look: "strip", title: ["Azure Blob"], detail: ["15 MB, checked"] },
    { id: "sendgrid", x: 10, y: 730, w: 160, h: 68, look: "strip", detail: ["email"] },
    { id: "twilio", x: 180, y: 730, w: 160, h: 68, look: "strip", detail: ["codes, SMS"] },
    { id: "job", x: 10, y: 850, w: 220, h: 68, look: "strip", title: ["Reminder job"], detail: ["upcoming visits"] },
    { id: "docker", x: 10, y: 950, w: 220, h: 60, look: "dashed", title: ["Docker Compose"] },
  ],
  wires: [
    { id: "web-api", d: "M 120 106 V 150", kind: "lane" },
    { id: "matrix-api", d: "M 244 184 H 230", kind: "dashed" },
    { id: "api-rate", d: "M 120 218 V 250", kind: "ink" },
    { id: "rate-token", d: "M 120 318 V 350", kind: "ink" },
    { id: "token-access", d: "M 120 418 V 450", kind: "ink" },
    { id: "access-prisma", d: "M 120 536 V 590 H 90 V 620", kind: "lane" },
    { id: "access-blob", d: "M 120 536 V 590 H 260 V 620", kind: "lane" },
    { id: "access-sendgrid", d: "M 120 536 V 590 H 4 V 764 H 10", kind: "lane" },
    { id: "access-twilio", d: "M 120 536 V 590 H 346 V 764 H 340", kind: "lane" },
    { id: "job-sendgrid", d: "M 90 850 V 798", kind: "ink" },
    { id: "job-twilio", d: "M 200 850 V 834 H 260 V 798", kind: "ink" },
  ],
  labels: [
    { x: 132, y: 130, lines: ["httpOnly cookie"], lane: true, of: ["web-api"] },
    { x: 132, y: 584, lines: ["route handlers"], lane: true, of: ["access-prisma", "access-blob", "access-sendgrid", "access-twilio"] },
  ],
};

const SERVICES = ["prisma", "twilio", "sendgrid", "blob"];

const lights: Record<string, string[]> = {
  web: ["web", "api", "web-api"],
  api: ["api", "web", "rate", "matrix", "web-api", "api-rate", "matrix-api", "frame"],
  rate: ["rate", "api", "token", "api-rate", "rate-token", "frame"],
  token: ["token", "rate", "access", "rate-token", "token-access", "frame"],
  access: ["access", "token", ...SERVICES, "token-access", ...SERVICES.map((s) => `access-${s}`), "frame"],
  prisma: ["prisma", "access", "access-prisma"],
  blob: ["blob", "access", "access-blob"],
  twilio: ["twilio", "access", "job", "access-twilio", "job-twilio"],
  sendgrid: ["sendgrid", "access", "job", "access-sendgrid", "job-sendgrid"],
  job: ["job", "twilio", "sendgrid", "job-twilio", "job-sendgrid"],
  matrix: ["matrix", "api", "matrix-api", "frame"],
  docker: ["docker", "web", "api", "prisma"],
};

export const patientconnect: HandSpec = {
  desktop,
  mobile,
  lights,
  ariaLabel:
    "Architecture diagram. The React web app calls the Express API with an httpOnly cookie. Every request passes the rate limiter, the token helper and the role and patient-access checks, in that order. Route handlers then reach Prisma and PostgreSQL, Twilio Verify, SendGrid and Azure Blob Storage. The visit reminder job sends through SendGrid and Twilio. The access matrix tests call every route as every role, and Docker Compose brings up Postgres, the API and the web app from a fresh clone. Hover or tap a component to see why it is there.",
};
