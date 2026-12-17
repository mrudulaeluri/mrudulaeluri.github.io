import type { HandSpec, Layout } from "../HandDiagram";

/**
 * Scalable Commerce Engine: a client order enters the Order service, whose saga coordinates
 * Inventory, Payment and Shipping over Kafka, with a transactional outbox for every write and a
 * dead-letter queue for messages that keep failing. Traces and metrics go to OpenTelemetry. Logs
 * and traces also flow through Kafka to the log intelligence service on ECS, which indexes them
 * and feeds the failure model and the root-cause assistant. The chaos tool breaks the services
 * and the reconciliation check proves no order was lost.
 */

const desktop: Layout = {
  label: 14,
  w: 1044,
  h: 630,
  top: 18,
  frame: { x: 12, y: 20, w: 646, h: 500 },
  frameLabels: [{ x: 28, y: 510, lines: ["Kubernetes cluster"], mono: true, of: ["frame"] }],
  boxes: [
    { id: "orders", x: 30, y: 56, w: 190, h: 86, look: "strip", title: ["Order service"], detail: ["REST + GraphQL", "PostgreSQL"] },
    { id: "saga", x: 250, y: 56, w: 190, h: 86, look: "key", title: ["Order saga"], detail: ["reserve → charge → ship", "undo on failure"] },
    { id: "outbox", x: 470, y: 56, w: 170, h: 86, look: "strip", title: ["Outbox"], detail: ["write + event", "in one transaction"] },
    { id: "kafka", x: 30, y: 190, w: 610, h: 56, look: "tint", title: ["Kafka · idempotent consumers"] },
    { id: "inventory", x: 30, y: 290, w: 190, h: 86, look: "strip", title: ["Inventory"], detail: ["reserve / release", "Redis catalog"] },
    { id: "payment", x: 250, y: 290, w: 190, h: 86, look: "strip", title: ["Payment"], detail: ["simulated", "idempotency key"] },
    { id: "shipping", x: 470, y: 290, w: 170, h: 86, look: "strip", title: ["Shipping"], detail: ["creates shipments", "DynamoDB sessions"] },
    { id: "dlq", x: 30, y: 420, w: 190, h: 70, look: "strip", title: ["SQS dead-letter"], detail: ["parks failing messages"] },
    { id: "otel", x: 250, y: 420, w: 390, h: 70, look: "strip", title: ["OpenTelemetry"], detail: ["Jaeger traces · Prometheus · Grafana"] },
    { id: "chaos", x: 30, y: 550, w: 250, h: 64, look: "dashed", title: ["Chaos tool", "kill · delay · duplicate"] },
    { id: "recon", x: 330, y: 550, w: 310, h: 64, look: "dashed", title: ["Reconciliation check", "0 lost · 0 duplicated"] },
    { id: "logintel", x: 700, y: 175, w: 330, h: 86, look: "key", title: ["Log intelligence"], detail: ["FastAPI · groups related errors", "into incidents"] },
    { id: "search", x: 700, y: 310, w: 330, h: 86, look: "strip", title: ["Elasticsearch + pgvector"], detail: ["keyword search +", "meaning search"] },
    { id: "failmodel", x: 700, y: 440, w: 155, h: 86, look: "strip", title: ["Failure model"], detail: ["LightGBM", "SHAP per alert"] },
    { id: "rca", x: 875, y: 440, w: 155, h: 86, look: "strip", title: ["Root cause"], detail: ["RAG over past", "incidents"] },
  ],
  wires: [
    { id: "client-orders", d: "M 125 40 V 56", kind: "lane" },
    { id: "orders-saga", d: "M 220 99 H 250", kind: "lane" },
    { id: "saga-outbox", d: "M 440 99 H 470", kind: "ink" },
    { id: "saga-kafka", d: "M 345 142 V 190", kind: "lane" },
    { id: "outbox-kafka", d: "M 555 142 V 190", kind: "ink" },
    { id: "kafka-inventory", d: "M 125 246 V 290", kind: "lane" },
    { id: "kafka-payment", d: "M 345 246 V 290", kind: "lane" },
    { id: "kafka-shipping", d: "M 555 246 V 290", kind: "lane" },
    { id: "kafka-dlq", d: "M 30 218 H 20 V 455 H 30", kind: "ink" },
    { id: "inventory-otel", d: "M 200 376 V 398 H 300 V 420", kind: "ink" },
    { id: "payment-otel", d: "M 345 376 V 420", kind: "ink" },
    { id: "shipping-otel", d: "M 555 376 V 420", kind: "ink" },
    { id: "kafka-logintel", d: "M 640 218 H 700", kind: "lane" },
    { id: "logintel-search", d: "M 865 261 V 310", kind: "lane" },
    { id: "search-failmodel", d: "M 777 396 V 440", kind: "lane" },
    { id: "search-rca", d: "M 952 396 V 440", kind: "lane" },
    { id: "chaos-frame", d: "M 155 550 V 520", kind: "dashed" },
    { id: "recon-frame", d: "M 485 550 V 520", kind: "dashed" },
  ],
  labels: [
    { x: 137, y: 50, lines: ["client order"], lane: true, of: ["client-orders"] },
    { x: 357, y: 172, lines: ["saga commands"], lane: true, of: ["saga-kafka"] },
    { x: 666, y: 166, lines: ["logs + traces"], lane: true, of: ["kafka-logintel"] },
    { x: 865, y: 150, lines: ["runs on Amazon ECS"], anchor: "middle", mono: true, of: ["logintel"] },
    { x: 567, y: 412, lines: ["traces, metrics"], anchor: "end", of: ["shipping-otel", "payment-otel"] },
  ],
};

const mobile: Layout = {
  label: 13,
  w: 350,
  h: 852,
  top: 2,
  frame: { x: 2, y: 8, w: 346, h: 452 },
  frameLabels: [{ x: 340, y: 452, lines: ["Kubernetes"], mono: true, anchor: "end", of: ["frame"] }],
  boxes: [
    { id: "orders", x: 14, y: 26, w: 156, h: 68, look: "strip", title: ["Orders"], detail: ["REST · GraphQL"] },
    { id: "saga", x: 180, y: 26, w: 160, h: 68, look: "key", title: ["Saga"], detail: ["undo on failure"] },
    { id: "dlq", x: 14, y: 120, w: 156, h: 56, look: "plain", title: ["SQS DLQ"] },
    { id: "outbox", x: 220, y: 120, w: 120, h: 56, look: "plain", title: ["Outbox"] },
    { id: "kafka", x: 14, y: 200, w: 326, h: 48, look: "tint", title: ["Kafka"] },
    { id: "inventory", x: 14, y: 280, w: 100, h: 56, look: "plain", title: ["Inventory"] },
    { id: "payment", x: 126, y: 280, w: 100, h: 56, look: "plain", title: ["Payment"] },
    { id: "shipping", x: 238, y: 280, w: 102, h: 56, look: "plain", title: ["Shipping"] },
    { id: "otel", x: 14, y: 366, w: 326, h: 68, look: "strip", title: ["OpenTelemetry"], detail: ["Jaeger · Prometheus · Grafana"] },
    { id: "chaos", x: 14, y: 480, w: 156, h: 56, look: "dashed", title: ["Chaos tool"] },
    { id: "recon", x: 184, y: 480, w: 156, h: 56, look: "dashed", title: ["Reconcile"] },
    { id: "logintel", x: 14, y: 570, w: 326, h: 68, look: "key", title: ["Log intelligence"], detail: ["FastAPI on ECS"] },
    { id: "search", x: 14, y: 670, w: 326, h: 56, look: "plain", title: ["Elasticsearch + pgvector"] },
    { id: "failmodel", x: 14, y: 770, w: 156, h: 68, look: "strip", title: ["Failure model"], detail: ["LightGBM + SHAP"] },
    { id: "rca", x: 184, y: 770, w: 156, h: 68, look: "strip", title: ["Root cause"], detail: ["RAG"] },
  ],
  wires: [
    { id: "orders-saga", d: "M 170 60 H 180", kind: "lane" },
    { id: "saga-kafka", d: "M 196 94 V 200", kind: "lane" },
    { id: "saga-outbox", d: "M 280 94 V 120", kind: "ink" },
    { id: "outbox-kafka", d: "M 280 176 V 200", kind: "ink" },
    { id: "kafka-dlq", d: "M 92 200 V 176", kind: "ink" },
    { id: "kafka-inventory", d: "M 64 248 V 280", kind: "lane" },
    { id: "kafka-payment", d: "M 176 248 V 280", kind: "lane" },
    { id: "kafka-shipping", d: "M 289 248 V 280", kind: "lane" },
    { id: "inventory-otel", d: "M 64 336 V 366", kind: "ink" },
    { id: "payment-otel", d: "M 176 336 V 366", kind: "ink" },
    { id: "shipping-otel", d: "M 289 336 V 366", kind: "ink" },
    { id: "chaos-frame", d: "M 92 480 V 460", kind: "dashed" },
    { id: "recon-frame", d: "M 262 480 V 460", kind: "dashed" },
    { id: "kafka-logintel", d: "M 14 224 H 7 V 604 H 14", kind: "lane" },
    { id: "logintel-search", d: "M 176 638 V 670", kind: "lane" },
    { id: "search-failmodel", d: "M 92 726 V 770", kind: "lane" },
    { id: "search-rca", d: "M 262 726 V 770", kind: "lane" },
  ],
  labels: [{ x: 20, y: 557, lines: ["logs + traces"], lane: true, of: ["kafka-logintel"] }],
};

const SERVICES = ["inventory", "payment", "shipping"];

const lights: Record<string, string[]> = {
  orders: ["orders", "saga", "client-orders", "orders-saga", "recon", "recon-frame"],
  saga: ["saga", "orders", "outbox", "kafka", "orders-saga", "saga-outbox", "saga-kafka"],
  outbox: ["outbox", "saga", "kafka", "saga-outbox", "outbox-kafka"],
  kafka: ["kafka", "saga", "outbox", "dlq", "logintel", ...SERVICES, "saga-kafka", "outbox-kafka", "kafka-dlq", "kafka-logintel", ...SERVICES.map((s) => `kafka-${s}`)],
  ...Object.fromEntries(SERVICES.map((s) => [s, [s, "kafka", "otel", `kafka-${s}`, `${s}-otel`]])),
  dlq: ["dlq", "kafka", "kafka-dlq"],
  otel: ["otel", ...SERVICES, ...SERVICES.map((s) => `${s}-otel`)],
  chaos: ["chaos", "chaos-frame", "frame", ...SERVICES],
  recon: ["recon", "recon-frame", "orders", "payment", "inventory"],
  logintel: ["logintel", "kafka", "search", "kafka-logintel", "logintel-search"],
  search: ["search", "logintel", "failmodel", "rca", "logintel-search", "search-failmodel", "search-rca"],
  failmodel: ["failmodel", "search", "search-failmodel"],
  rca: ["rca", "search", "search-rca"],
};

export const commerce: HandSpec = {
  desktop,
  mobile,
  lights,
  ariaLabel:
    "Architecture diagram. A client order enters the Order service, whose saga coordinates the Inventory, Payment and Shipping services over Kafka, with a transactional outbox so each write and its event commit together, and an Amazon SQS dead-letter queue for messages that keep failing. Every service sends traces and metrics to OpenTelemetry, Jaeger, Prometheus and Grafana. These services run on Kubernetes. Logs and traces also flow through Kafka to the log intelligence service on Amazon ECS, which indexes them in Elasticsearch and pgvector for the LightGBM failure model and the root-cause assistant. A chaos tool breaks the services during load tests, and a reconciliation check confirms every order matches its payment and inventory changes. Hover or tap a component to see why it is there.",
};
