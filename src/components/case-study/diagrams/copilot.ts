import type { HandSpec, Layout } from "../HandDiagram";

/**
 * Enterprise AI Copilot: connectors sync Google Drive, Slack and PostgreSQL through ingest into
 * pgvector, with an access list on every chunk. An employee signs in through SSO and asks in the
 * chat app, whose API calls the LangGraph agent. The agent reaches its MCP tools through the
 * permission filter, calls the model switch, and sends its draft to the answer verifier, which
 * streams the cited answer back. The eval harness calls the API on every pull request, and
 * Terraform builds the whole customer environment.
 */

const desktop: Layout = {
  label: 14,
  w: 1044,
  h: 600,
  top: 18,
  frame: { x: 8, y: 20, w: 1028, h: 462 },
  frameLabels: [{ x: 24, y: 470, lines: ["one customer's isolated AWS environment"], mono: true, of: ["frame"] }],
  boxes: [
    { id: "drive", x: 20, y: 40, w: 200, h: 86, look: "strip", title: ["Google Drive"], detail: ["~300 documents", "incremental sync"] },
    { id: "slack", x: 20, y: 150, w: 200, h: 86, look: "strip", title: ["Slack"], detail: ["threads + members", "private-channel ACLs"] },
    { id: "pg", x: 20, y: 260, w: 200, h: 86, look: "strip", title: ["PostgreSQL"], detail: ["orders, refunds", "read-only, row filter"] },
    { id: "ingest", x: 270, y: 180, w: 200, h: 86, look: "strip", title: ["Ingest + chunking"], detail: ["stable chunk IDs", "deletes by doc ID"] },
    { id: "embed", x: 270, y: 330, w: 200, h: 86, look: "strip", title: ["pgvector"], detail: ["embeddings +", "access list per chunk"] },
    { id: "model", x: 520, y: 40, w: 200, h: 70, look: "strip", title: ["Model switch"], detail: ["Anthropic API | Bedrock"] },
    { id: "agent", x: 520, y: 170, w: 200, h: 86, look: "key", title: ["LangGraph agent"], detail: ["plans, picks tools", "checks its answer"] },
    { id: "perm", x: 520, y: 330, w: 200, h: 86, look: "key", title: ["Permission filter"], detail: ["role inside the query", "restricted never returned"] },
    { id: "sso", x: 820, y: 56, w: 200, h: 86, look: "strip", title: ["SSO + roles"], detail: ["Keycloak · 4 roles", "audit log"] },
    { id: "chat", x: 820, y: 180, w: 200, h: 86, look: "strip", title: ["Chat app"], detail: ["Next.js · Tailwind", "clickable citations"] },
    { id: "verifier", x: 820, y: 330, w: 200, h: 86, look: "strip", title: ["Answer verifier"], detail: ["claim ↔ source", "refuses without evidence"] },
    { id: "eval", x: 560, y: 500, w: 250, h: 70, look: "dashed", title: ["Eval harness in CI", "200 golden · 400 leaks"] },
    { id: "terraform", x: 20, y: 500, w: 250, h: 70, look: "dashed", title: ["Terraform module", "one env per customer"] },
  ],
  wires: [
    { id: "drive-ingest", d: "M 220 83 H 245 V 200 H 270", kind: "ink" },
    { id: "slack-ingest", d: "M 220 223 H 270", kind: "ink" },
    { id: "pg-ingest", d: "M 220 303 H 245 V 246 H 270", kind: "ink" },
    { id: "ingest-embed", d: "M 370 266 V 330", kind: "ink" },
    { id: "employee-sso", d: "M 920 34 V 56", kind: "lane" },
    { id: "sso-chat", d: "M 920 142 V 180", kind: "lane" },
    { id: "chat-agent", d: "M 820 200 H 720", kind: "lane" },
    { id: "agent-model", d: "M 620 170 V 110", kind: "ink" },
    { id: "agent-perm", d: "M 620 256 V 330", kind: "lane" },
    { id: "perm-embed", d: "M 520 373 H 470", kind: "lane" },
    { id: "perm-pg", d: "M 620 416 V 450 H 120 V 346", kind: "lane" },
    { id: "agent-verifier", d: "M 720 240 H 770 V 373 H 820", kind: "ink" },
    { id: "verifier-chat", d: "M 920 330 V 266", kind: "lane" },
    { id: "eval-agent", d: "M 745 500 V 250 H 720", kind: "dashed" },
    { id: "terraform-frame", d: "M 270 535 H 300 V 482", kind: "dashed" },
  ],
  labels: [
    { x: 250, y: 142, lines: ["connectors"], of: ["drive-ingest", "slack-ingest", "pg-ingest"] },
    { x: 920, y: 28, lines: ["employee signs in"], anchor: "middle", lane: true, of: ["employee-sso"] },
    { x: 770, y: 192, lines: ["API"], anchor: "middle", lane: true, of: ["chat-agent"] },
    { x: 632, y: 284, lines: ["MCP tools", "docs · SQL · Slack"], lane: true, of: ["agent-perm"] },
    { x: 632, y: 444, lines: ["live SQL, filtered by role"], lane: true, of: ["perm-pg"] },
    { x: 782, y: 300, lines: ["draft"], of: ["agent-verifier"] },
    { x: 932, y: 304, lines: ["streamed,", "cited"], lane: true, of: ["verifier-chat"] },
    { x: 822, y: 530, lines: ["every pull request"], of: ["eval-agent"] },
  ],
};

const mobile: Layout = {
  label: 13,
  w: 350,
  h: 972,
  top: 2,
  frame: { x: 2, y: 8, w: 346, h: 872 },
  frameLabels: [{ x: 340, y: 868, lines: ["one customer's AWS env"], mono: true, anchor: "end", of: ["frame"] }],
  boxes: [
    { id: "drive", x: 10, y: 20, w: 105, h: 56, look: "plain", title: ["Drive"] },
    { id: "slack", x: 122, y: 20, w: 105, h: 56, look: "plain", title: ["Slack"] },
    { id: "pg", x: 234, y: 20, w: 106, h: 56, look: "plain", title: ["Postgres"] },
    { id: "ingest", x: 10, y: 110, w: 220, h: 68, look: "strip", title: ["Ingest + chunking"], detail: ["stable chunk IDs"] },
    { id: "embed", x: 10, y: 210, w: 220, h: 68, look: "tint", title: ["pgvector + ACLs"] },
    { id: "perm", x: 10, y: 310, w: 220, h: 86, look: "key", title: ["Permission filter"], detail: ["role inside the query", "restricted never returned"] },
    { id: "agent", x: 10, y: 440, w: 220, h: 86, look: "key", title: ["LangGraph agent"], detail: ["plans, picks tools", "checks its answer"] },
    { id: "model", x: 244, y: 440, w: 100, h: 86, look: "strip", title: ["Model"], detail: ["Anthropic", "or Bedrock"] },
    { id: "eval", x: 244, y: 570, w: 100, h: 68, look: "dashed", title: ["Eval", "in CI"] },
    { id: "verifier", x: 10, y: 570, w: 220, h: 68, look: "strip", title: ["Answer verifier"], detail: ["refuses w/o evidence"] },
    { id: "chat", x: 10, y: 680, w: 220, h: 68, look: "strip", title: ["Chat app"], detail: ["cited, streamed"] },
    { id: "sso", x: 10, y: 790, w: 220, h: 68, look: "strip", title: ["SSO + roles"], detail: ["Keycloak · audit log"] },
    { id: "terraform", x: 10, y: 900, w: 220, h: 56, look: "dashed", title: ["Terraform per customer"] },
  ],
  wires: [
    { id: "drive-ingest", d: "M 62 76 V 110", kind: "ink" },
    { id: "slack-ingest", d: "M 174 76 V 110", kind: "ink" },
    { id: "pg-ingest", d: "M 287 76 V 94 H 210 V 110", kind: "ink" },
    { id: "ingest-embed", d: "M 120 178 V 210", kind: "ink" },
    { id: "perm-embed", d: "M 120 310 V 278", kind: "lane" },
    { id: "perm-pg", d: "M 230 340 H 344 V 48 H 340", kind: "lane" },
    { id: "agent-perm", d: "M 120 440 V 396", kind: "lane" },
    { id: "agent-model", d: "M 230 474 H 244", kind: "ink" },
    { id: "agent-verifier", d: "M 120 526 V 570", kind: "ink" },
    { id: "verifier-chat", d: "M 120 638 V 680", kind: "lane" },
    { id: "chat-agent", d: "M 10 714 H 4 V 483 H 10", kind: "lane" },
    { id: "sso-chat", d: "M 120 790 V 748", kind: "lane" },
    { id: "eval-agent", d: "M 294 570 V 544 H 200 V 526", kind: "dashed" },
    { id: "terraform-frame", d: "M 120 900 V 880", kind: "dashed" },
  ],
  labels: [
    { x: 132, y: 424, lines: ["MCP tools"], lane: true, of: ["agent-perm"] },
    { x: 132, y: 554, lines: ["draft"], of: ["agent-verifier"] },
  ],
};

const SOURCES = ["drive", "slack", "pg"];

const lights: Record<string, string[]> = {
  ...Object.fromEntries(SOURCES.map((s) => [s, [s, "ingest", `${s}-ingest`, ...(s === "pg" ? ["perm", "perm-pg"] : [])]])),
  ingest: ["ingest", ...SOURCES, "embed", ...SOURCES.map((s) => `${s}-ingest`), "ingest-embed"],
  embed: ["embed", "ingest", "perm", "ingest-embed", "perm-embed"],
  perm: ["perm", "embed", "pg", "agent", "perm-embed", "perm-pg", "agent-perm"],
  sso: ["sso", "chat", "employee-sso", "sso-chat"],
  chat: ["chat", "sso", "agent", "verifier", "sso-chat", "chat-agent", "verifier-chat"],
  agent: ["agent", "chat", "model", "perm", "verifier", "eval", "chat-agent", "agent-model", "agent-perm", "agent-verifier", "eval-agent"],
  model: ["model", "agent", "agent-model"],
  verifier: ["verifier", "agent", "chat", "agent-verifier", "verifier-chat"],
  eval: ["eval", "agent", "eval-agent"],
  terraform: ["terraform", "terraform-frame", "frame"],
};

export const copilot: HandSpec = {
  desktop,
  mobile,
  lights,
  ariaLabel:
    "Architecture diagram. Connectors sync Google Drive, Slack and a PostgreSQL orders database through ingest and chunking into pgvector, with an access list on every chunk. An employee signs in through Keycloak SSO and asks in the chat app, whose API calls the LangGraph agent. The agent calls MCP tools for document search, SQL and Slack search through the permission filter, which applies the asker's role inside the query to pgvector and PostgreSQL. The agent calls the model switch, the Anthropic API or Amazon Bedrock, and sends its draft to the answer verifier, which streams a cited answer back to the chat app. The eval harness calls the agent on every pull request, and a Terraform module builds one isolated AWS environment per customer. Hover or tap a component to see why it is there.",
};
