import type { HandSpec, Layout } from "../HandDiagram";

/**
 * Hotel Data Warehouse: a generator scales the public booking dataset into S3. In the daily
 * Airflow run, PySpark cleans it, sending bad rows to quarantine, and dbt builds the star schema
 * with type 2 dimensions behind 46 blocking quality rules. The same marts load into four
 * warehouses, which the benchmark runner compares and Metabase reports from.
 */

const desktop: Layout = {
  label: 14,
  w: 1044,
  h: 640,
  top: 18,
  frame: { x: 410, y: 30, w: 630, h: 385 },
  frameLabels: [{ x: 1024, y: 409, lines: ["daily Airflow run"], mono: true, anchor: "end", of: ["frame"] }],
  boxes: [
    { id: "gen", x: 20, y: 56, w: 170, h: 86, look: "strip", title: ["Data generator"], detail: ["120K → 12.4M rows", "bad rows injected"] },
    { id: "s3", x: 225, y: 56, w: 160, h: 86, look: "strip", title: ["S3 landing"], detail: ["Parquet,", "partitioned by date"] },
    { id: "spark", x: 430, y: 56, w: 190, h: 86, look: "key", title: ["PySpark cleaning"], detail: ["dedup, fix types", "reason codes"] },
    { id: "quarantine", x: 430, y: 190, w: 190, h: 70, look: "dashed", title: ["Quarantine", "alert above 1%"] },
    { id: "airflow", x: 680, y: 56, w: 170, h: 86, look: "strip", title: ["Airflow DAG"], detail: ["daily · backfills", "retries, alerts"] },
    { id: "dbt", x: 680, y: 190, w: 170, h: 86, look: "key", title: ["dbt models"], detail: ["staging → int → mart", "tests on every model"] },
    { id: "dq", x: 880, y: 190, w: 150, h: 86, look: "strip", title: ["Quality rules"], detail: ["46 checks", "block before marts"] },
    { id: "star", x: 680, y: 310, w: 170, h: 86, look: "key", title: ["Star schema"], detail: ["fct_bookings +", "4 dimensions"] },
    { id: "scd", x: 880, y: 310, w: 150, h: 86, look: "strip", title: ["Type 2 dims"], detail: ["old versions kept", "with valid dates"] },
    { id: "redshift", node: "wh", x: 20, y: 460, w: 150, h: 56, look: "plain", title: ["Redshift"] },
    { id: "snowflake", node: "wh", x: 190, y: 460, w: 150, h: 56, look: "plain", title: ["Snowflake"] },
    { id: "clickhouse", node: "wh", x: 360, y: 460, w: 150, h: 56, look: "plain", title: ["ClickHouse"] },
    { id: "duckdb", node: "wh", x: 530, y: 460, w: 150, h: 56, look: "plain", title: ["DuckDB"] },
    { id: "bench", x: 330, y: 562, w: 210, h: 64, look: "dashed", title: ["Benchmark runner", "15 queries · cost per run"] },
    { id: "metabase", x: 760, y: 453, w: 200, h: 70, look: "strip", title: ["Metabase"], detail: ["occupancy, revenue"] },
  ],
  wires: [
    { id: "gen-s3", d: "M 190 99 H 225", kind: "lane" },
    { id: "s3-spark", d: "M 385 99 H 430", kind: "lane" },
    { id: "spark-quarantine", d: "M 525 142 V 190", kind: "ink" },
    { id: "airflow-spark", d: "M 680 99 H 620", kind: "ink" },
    { id: "spark-dbt", d: "M 620 124 H 650 V 233 H 680", kind: "lane" },
    { id: "airflow-dbt", d: "M 765 142 V 190", kind: "ink" },
    { id: "dq-dbt", d: "M 880 233 H 850", kind: "ink" },
    { id: "dbt-star", d: "M 765 276 V 310", kind: "lane" },
    { id: "scd-star", d: "M 880 353 H 850", kind: "ink" },
    { id: "star-redshift", d: "M 765 396 V 440 H 95 V 460", kind: "lane" },
    { id: "star-snowflake", d: "M 765 440 H 265 V 460", kind: "lane" },
    { id: "star-clickhouse", d: "M 765 440 H 435 V 460", kind: "lane" },
    { id: "star-duckdb", d: "M 765 440 H 605 V 460", kind: "lane" },
    { id: "bench-clickhouse", d: "M 435 562 V 516", kind: "dashed" },
    { id: "bench-redshift", d: "M 360 562 V 540 H 95 V 516", kind: "dashed" },
    { id: "bench-snowflake", d: "M 360 540 H 265 V 516", kind: "dashed" },
    { id: "bench-duckdb", d: "M 510 562 V 540 H 605 V 516", kind: "dashed" },
    { id: "wh-metabase", d: "M 680 488 H 760", kind: "ink" },
  ],
  labels: [
    { x: 537, y: 170, lines: ["bad rows"], of: ["spark-quarantine"] },
    { x: 650, y: 88, lines: ["runs"], anchor: "middle", of: ["airflow-spark"] },
    { x: 658, y: 166, lines: ["clean", "Parquet"], lane: true, of: ["spark-dbt"] },
    { x: 777, y: 297, lines: ["builds"], lane: true, of: ["dbt-star"] },
    { x: 700, y: 434, lines: ["same marts"], anchor: "end", lane: true, of: ["star-redshift", "star-snowflake", "star-clickhouse", "star-duckdb"] },
  ],
};

const mobile: Layout = {
  label: 13,
  w: 350,
  h: 712,
  top: 2,
  frame: { x: 2, y: 176, w: 346, h: 300 },
  frameLabels: [{ x: 340, y: 470, lines: ["daily run"], mono: true, anchor: "end", of: ["frame"] }],
  boxes: [
    { id: "gen", x: 14, y: 20, w: 200, h: 56, look: "plain", title: ["Generator"] },
    { id: "s3", x: 14, y: 104, w: 200, h: 56, look: "plain", title: ["S3 · Parquet"] },
    { id: "airflow", x: 226, y: 104, w: 114, h: 56, look: "dashed", title: ["Airflow"] },
    { id: "spark", x: 14, y: 190, w: 200, h: 68, look: "key", title: ["PySpark"], detail: ["dedup, fix types"] },
    { id: "quarantine", x: 226, y: 190, w: 114, h: 68, look: "dashed", title: ["Quarantine"] },
    { id: "dbt", x: 14, y: 290, w: 200, h: 68, look: "key", title: ["dbt models"], detail: ["stg → int → mart"] },
    { id: "dq", x: 226, y: 290, w: 114, h: 68, look: "plain", title: ["46 rules"] },
    { id: "star", x: 14, y: 390, w: 200, h: 68, look: "key", title: ["Star schema"], detail: ["fact + 4 dims"] },
    { id: "scd", x: 226, y: 390, w: 114, h: 68, look: "plain", title: ["Type 2"] },
    { id: "redshift", node: "wh", x: 14, y: 500, w: 156, h: 48, look: "plain", title: ["Redshift"] },
    { id: "snowflake", node: "wh", x: 184, y: 500, w: 156, h: 48, look: "plain", title: ["Snowflake"] },
    { id: "clickhouse", node: "wh", x: 14, y: 560, w: 156, h: 48, look: "plain", title: ["ClickHouse"] },
    { id: "duckdb", node: "wh", x: 184, y: 560, w: 156, h: 48, look: "plain", title: ["DuckDB"] },
    { id: "bench", x: 14, y: 640, w: 156, h: 56, look: "dashed", title: ["Benchmarks"] },
    { id: "metabase", x: 184, y: 640, w: 156, h: 56, look: "plain", title: ["Metabase"] },
  ],
  wires: [
    { id: "gen-s3", d: "M 114 76 V 104", kind: "lane" },
    { id: "s3-spark", d: "M 114 160 V 190", kind: "lane" },
    { id: "airflow-spark", d: "M 283 160 V 176", kind: "dashed" },
    { id: "spark-quarantine", d: "M 214 224 H 226", kind: "ink" },
    { id: "spark-dbt", d: "M 114 258 V 290", kind: "lane" },
    { id: "dq-dbt", d: "M 226 324 H 214", kind: "ink" },
    { id: "dbt-star", d: "M 114 358 V 390", kind: "lane" },
    { id: "scd-star", d: "M 226 424 H 214", kind: "ink" },
    { id: "star-redshift", d: "M 114 458 V 500", kind: "lane" },
    { id: "bench-clickhouse", d: "M 92 640 V 608", kind: "dashed" },
    { id: "wh-metabase", d: "M 262 608 V 640", kind: "ink" },
  ],
  labels: [{ x: 126, y: 493, lines: ["same marts → 4 warehouses"], lane: true, of: ["star-redshift"] }],
};

const WH = ["redshift", "snowflake", "clickhouse", "duckdb"];

const lights: Record<string, string[]> = {
  gen: ["gen", "s3", "gen-s3"],
  s3: ["s3", "gen", "spark", "gen-s3", "s3-spark"],
  spark: ["spark", "s3", "quarantine", "dbt", "airflow", "s3-spark", "spark-quarantine", "spark-dbt", "airflow-spark"],
  quarantine: ["quarantine", "spark", "spark-quarantine"],
  airflow: ["airflow", "spark", "dbt", "airflow-spark", "airflow-dbt", "frame"],
  dbt: ["dbt", "spark", "airflow", "dq", "star", "spark-dbt", "airflow-dbt", "dq-dbt", "dbt-star"],
  dq: ["dq", "dbt", "dq-dbt"],
  star: ["star", "dbt", "scd", "dbt-star", "scd-star", ...WH, ...WH.map((w) => `star-${w}`)],
  scd: ["scd", "star", "scd-star"],
  ...Object.fromEntries(WH.map((w) => [w, [...WH, "star", "metabase", ...WH.map((x) => `star-${x}`), "wh-metabase"]])),
  wh: [...WH, "star", "metabase", ...WH.map((x) => `star-${x}`), "wh-metabase"],
  bench: ["bench", ...WH, ...WH.map((w) => `bench-${w}`)],
  metabase: ["metabase", "duckdb", "wh-metabase"],
};

export const hotel: HandSpec = {
  desktop,
  mobile,
  lights,
  ariaLabel:
    "Architecture diagram. A data generator scales the public Hotel Booking Demand dataset to 12.4 million rows with injected errors and writes them to an S3 landing zone as date-partitioned Parquet. In the daily Airflow run, PySpark cleans the rows and sends unfixable ones to quarantine, then dbt builds staging, intermediate and mart layers into a star schema with type 2 slowly changing dimensions, behind 46 blocking data quality rules. The same marts load into Amazon Redshift, Snowflake, ClickHouse and DuckDB, which a benchmark runner compares on 15 report queries, with a Metabase dashboard on top. Hover or tap a component to see why it is there.",
};
