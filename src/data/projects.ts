import type { Project } from "./types";

export type { Project } from "./types";

export const projects: Project[] = [
  {
    slug: "seatsafe",
    name: "SeatSafe",
    title: "SeatSafe: Fault-Tolerant Distributed Ticket Booking",
    hook: "What happens when 10,000 people try to buy the same seat at the same moment?",
    lanes: ["backend", "cloud", "systems"],
    flagshipOf: "backend",
    status: "shipped",
    year: "2026",
    period: "Fall 2026",
    featured: true,
    sim: "seatsafe",
    stack: [
      "Go",
      "gRPC",
      "Protocol Buffers",
      "Raft (etcd)",
      "Pebble",
      "Two-Phase Commit",
      "Docker",
      "AWS EC2",
      "GitHub Actions",
      "Prometheus",
      "Grafana",
    ],
    bullets: [
      "Architected a sharded, Raft-replicated booking backend in **Go** and **gRPC**, partitioning 69K seats across 3 replica groups (9 nodes) and sustaining ~12K bookings per second under 10K concurrent users",
      "Eliminated half-booked cross-shard orders by building a **two-phase commit** coordinator on its own Raft group with no-wait locking and presumed-abort recovery, keeping zero double bookings through coordinator and shard crashes",
      "Proved correctness across 500+ chaos runs with **Porcupine** linearizability checks and cut client-observed failover from ~1.2s to ~750ms by tuning election timeouts, holding p99 at ~38ms in **Grafana**",
    ],
    tradeoff:
      "Chose no-wait locking over deadlock detection to keep the commit path fast, accepting more aborts under contention, which clients retry automatically",
    challenge:
      "A booking that spans two shards can end up half committed when a coordinator or a shard dies in the middle of the order. Every seat has to be sold exactly once, even while nodes are crashing and leaders are changing.",
    architecture: {
      nodes: [
        { id: "client", label: "Load generator (10K users)", why: "Real contention needs real concurrency, so the client pool hammers the same seats on purpose." },
        { id: "gateway", label: "gRPC booking API", why: "gRPC with Protocol Buffers keeps the request path small and strongly typed across nine nodes." },
        { id: "coord", label: "2PC coordinator (own Raft group)", why: "A replicated coordinator means a coordinator crash never strands a cross-shard order." },
        { id: "shardA", label: "Shard group A (3 Raft nodes)", why: "Each shard owns a slice of the 69K seats, so most bookings touch a single group." },
        { id: "shardB", label: "Shard group B (3 Raft nodes)", why: "Three replicas per group survive one node loss without losing a committed booking." },
        { id: "shardC", label: "Shard group C (3 Raft nodes)", why: "Sharding by seat range spreads 12K bookings per second across groups." },
        { id: "pebble", label: "Pebble storage", why: "An embedded LSM store gives durable, fast writes without a separate database process." },
        { id: "obs", label: "Prometheus + Grafana", why: "Failover time and p99 are measured, not estimated, on every chaos run." },
      ],
      edges: [
        ["client", "gateway"],
        ["gateway", "coord"],
        ["gateway", "shardA"],
        ["coord", "shardA"],
        ["coord", "shardB"],
        ["coord", "shardC"],
        ["shardA", "pebble"],
        ["shardB", "pebble"],
        ["shardC", "pebble"],
        ["gateway", "obs"],
      ],
    },
    decisions: [
      {
        title: "No-wait locking over deadlock detection",
        detail:
          "Chose no-wait locking over deadlock detection to keep the commit path fast, accepting more aborts under contention, which clients retry automatically.",
        tradeoff: true,
      },
      {
        title: "Presumed-abort recovery",
        detail:
          "If the coordinator forgets a transaction after a crash, participants treat it as aborted. That keeps recovery simple and never produces a half-booked order.",
      },
      {
        title: "Tuned election timeouts instead of adding more replicas",
        detail:
          "Client-observed failover dropped from about 1.2s to about 750ms by tightening Raft election timeouts, which cost nothing in hardware.",
      },
      {
        title: "Linearizability checks as the definition of correct",
        detail:
          "Porcupine replays every chaos run against a sequential model, so correctness is proved by the history rather than by the absence of visible bugs.",
      },
    ],
    metrics: [
      { value: "~12K", label: "bookings per second under 10K concurrent users" },
      { value: "0", label: "double bookings across 500+ chaos runs" },
      { value: "~750ms", label: "client-observed failover, down from ~1.2s" },
      { value: "~38ms", label: "p99 latency in Grafana" },
    ],
  },
  {
    slug: "enterprise-ai-copilot",
    name: "Enterprise AI Copilot",
    title: "Enterprise AI Copilot",
    hook: "An AI copilot for enterprise teams. Full write-up coming soon.",
    lanes: ["ai", "fullstack", "cloud"],
    flagshipOf: "ai",
    featured: true,
    status: "planned",
    year: "2026",
    // Placeholder entry: the write-up, stack, numbers and diagram are still to come.
    stack: [],
    bullets: ["Write-up coming soon.", "Write-up coming soon.", "Write-up coming soon."],
    challenge: "Write-up coming soon.",
    architecture: { nodes: [], edges: [] },
    decisions: [],
    metrics: [],
  },
  {
    slug: "clinical-rag-planner",
    name: "Clinical RAG Planner",
    title: "Cost-Aware Retrieval Planning for Clinical RAG",
    hook: "A clinical question could hit a database, a vector index or a knowledge graph. Which ones are worth paying for?",
    lanes: ["ai", "ml", "datasci"],
    status: "shipped",
    featured: true,
    year: "2026",
    period: "Fall 2026, CSE 598",
    noPublicCode: true,
    stack: [
      "Python",
      "PyTorch",
      "HuggingFace",
      "PostgreSQL",
      "scikit-learn",
      "Llama-3.1-8B-Instruct",
      "MIMIC-IV",
      "NVIDIA A100",
    ],
    bullets: [
      "Built a cost-aware retrieval planner in **Python** and **PyTorch** that routes clinical questions across **PostgreSQL**, a vector index and a knowledge graph over **MIMIC-IV**, querying 40% fewer sources at under 5% planning overhead",
      "Cut tokens sent to the LLM by 35% by choosing filter-first or search-first plans per question from **selectivity estimates**, instead of one fixed retrieval order",
      "Stayed within 5 points of the strongest baseline's accuracy on a 400-question eval set by training an LLM-free **logistic regression** source selector over question embeddings on an **NVIDIA A100**",
    ],
    challenge:
      "Querying every source for every question is accurate and expensive. The planner has to decide, per question, which sources to pay for and in what order, without spending more on planning than it saves.",
    architecture: {
      nodes: [
        { id: "q", label: "Clinical question", why: "Questions arrive in natural language, so the planner starts from an embedding rather than a parsed query." },
        { id: "emb", label: "Question embedding", why: "A fixed embedding makes the selector cheap enough to run on every request." },
        { id: "sel", label: "Logistic regression source selector", why: "An LLM-free selector keeps planning overhead under 5% of the retrieval budget." },
        { id: "plan", label: "Filter-first or search-first plan", why: "Selectivity estimates decide whether to narrow with SQL first or search first, per question." },
        { id: "pg", label: "PostgreSQL (MIMIC-IV)", why: "Structured facts like labs and medications are cheapest to answer with a filter." },
        { id: "vec", label: "Vector index", why: "Free-text notes need semantic search, which is the most expensive source in tokens." },
        { id: "kg", label: "Knowledge graph", why: "Relationships between conditions and treatments are a graph question, not a table scan." },
        { id: "llm", label: "Llama-3.1-8B-Instruct", why: "The LLM only sees what the plan retrieved, which is where the 35% token saving comes from." },
      ],
      edges: [
        ["q", "emb"],
        ["emb", "sel"],
        ["sel", "plan"],
        ["plan", "pg"],
        ["plan", "vec"],
        ["plan", "kg"],
        ["pg", "llm"],
        ["vec", "llm"],
        ["kg", "llm"],
      ],
    },
    decisions: [
      {
        title: "A classifier, not an LLM, plans retrieval",
        detail:
          "Asking the LLM which sources to query would cost more than the sources themselves. A logistic regression over question embeddings makes the same decision in a fraction of the time.",
      },
      {
        title: "Plan shape depends on selectivity",
        detail:
          "When a structured filter is highly selective, it runs first and shrinks the search space. When it is not, semantic search goes first. One fixed order loses in both cases.",
      },
      {
        title: "Accuracy is a constraint, not the objective",
        detail:
          "The planner is tuned to stay within 5 points of the strongest query-everything baseline on a 400-question eval set while cutting sources queried by 40%.",
      },
    ],
    metrics: [
      { value: "40%", label: "fewer sources queried per question" },
      { value: "35%", label: "fewer tokens sent to the LLM" },
      { value: "<5%", label: "planning overhead" },
    ],
  },
  {
    slug: "rag-systems-survey",
    name: "RAG Systems Survey",
    title: "Systems for Retrieval-Augmented Generation: A Survey",
    hook: "A RAG demo takes an afternoon. What decides whether it is fast, cheap and right in production?",
    lanes: ["ml"],
    status: "shipped",
    year: "2026",
    period: "CSE 598, Arizona State University",
    noPublicCode: true,
    stack: ["RAG", "Vector search", "Indexing", "Caching", "LLM serving"],
    bullets: [
      "Surveyed the systems side of **retrieval-augmented generation** for CSE 598 at ASU: how **retrieval**, **indexing**, **caching** and **serving** decisions shape a production pipeline",
      "Compared the design choices at each stage on three axes together, **latency**, **cost** and **answer quality**, instead of on answer quality alone",
      "Organized the literature by pipeline stage, so the tradeoffs for one part of the system can be read without the rest",
    ],
    challenge:
      "Most writing on RAG is about models and prompts. In a production pipeline, latency, cost and answer quality are set just as much by systems decisions: how documents are indexed, how retrieval runs, what gets cached and how the model is served. This survey maps those decisions and what each one costs.",
    architecture: {
      nodes: [
        { id: "docs", label: "Document corpus", why: "Everything downstream is limited by how the source documents are chunked and stored." },
        { id: "index", label: "Indexing", why: "Index structure trades build time and memory against how fast and how accurately retrieval can run." },
        { id: "retrieve", label: "Retrieval", why: "How many candidates are fetched, and how they are ranked, sets both answer quality and the tokens paid for." },
        { id: "cache", label: "Caching", why: "Repeated questions and repeated context are the cheapest latency and cost savings a pipeline has." },
        { id: "serve", label: "LLM serving", why: "The model is usually the slowest and most expensive stage, so how it is served dominates the latency budget." },
        { id: "answer", label: "Answer", why: "Quality is judged at the end, but it is decided by every stage before it." },
      ],
      edges: [
        ["docs", "index"],
        ["index", "retrieve"],
        ["retrieve", "cache"],
        ["cache", "serve"],
        ["serve", "answer"],
      ],
    },
    decisions: [
      {
        title: "Systems, not models",
        detail:
          "The survey leaves model architecture and prompting to other work and stays on the infrastructure around the model, which is where production pipelines spend most of their engineering time.",
      },
      {
        title: "Three axes at once",
        detail:
          "A change that improves answer quality often costs latency or money. Each design choice is read against all three, so the tradeoff is visible instead of hidden.",
      },
    ],
    metrics: [
      { value: "4", label: "pipeline stages covered: retrieval, indexing, caching, serving" },
      { value: "3", label: "axes compared: latency, cost, answer quality" },
    ],
  },
  {
    slug: "patientconnect360",
    name: "PatientConnect360",
    title: "PatientConnect360: Role-Based Healthcare Platform",
    hook: "Four kinds of users share one patient record, and none of them should see what they shouldn't.",
    lanes: ["fullstack", "cloud"],
    status: "shipped",
    year: "2026",
    period: "Apr 2026",
    links: [{ label: "GitHub", href: "https://github.com/mrudulaeluri29/PatientConnect360" }],
    stack: [
      "Node.js",
      "Express",
      "Prisma",
      "PostgreSQL",
      "React",
      "TypeScript",
      "React Native",
      "Expo",
      "Azure",
      "Twilio Verify",
      "SendGrid",
      "GitHub Actions",
    ],
    bullets: [
      "Owned backend security for a 5-person team's healthcare platform in **Node.js**, **Express** and **Prisma** on Azure PostgreSQL, enforcing **JWT** auth in httpOnly cookies and **role-based access** across 4 dashboards and 40+ REST endpoints",
      "Restored OTP delivery to 100% by tracing a failing **Twilio Verify** flow to a malformed environment config, then added email OTP through **SendGrid** dynamic templates as a fallback",
      "Secured patient document uploads with **Azure Blob Storage** and short-lived signed URLs, gated by **GitHub Actions** CI running 60+ tests on every pull request",
    ],
    challenge:
      "Patients, caregivers, clinicians and administrators all work from the same record. The auth layer has to make the wrong view impossible, and the login flow has to keep working when a third-party OTP provider silently fails.",
    architecture: {
      nodes: [
        { id: "web", label: "React + TypeScript web", why: "Clinicians and admins live on desktop, so the web client gets the full dashboard surface." },
        { id: "mobile", label: "React Native + Expo app", why: "Patients and caregivers mostly check in from a phone, served by the same API." },
        { id: "api", label: "Express API (40+ endpoints)", why: "One backend for both clients keeps authorization rules in a single place." },
        { id: "auth", label: "JWT in httpOnly cookies + RBAC", why: "httpOnly cookies keep tokens away from page scripts, and role checks run on every route." },
        { id: "otp", label: "Twilio Verify + SendGrid OTP", why: "Email OTP is a fallback, so a broken SMS path no longer locks users out." },
        { id: "db", label: "Azure PostgreSQL via Prisma", why: "A typed schema catches access mistakes at compile time, not in production." },
        { id: "blob", label: "Azure Blob + signed URLs", why: "Short-lived signed URLs mean documents are never publicly addressable." },
        { id: "ci", label: "GitHub Actions (60+ tests)", why: "Every pull request runs the auth and upload tests before it can merge." },
      ],
      edges: [
        ["web", "api"],
        ["mobile", "api"],
        ["api", "auth"],
        ["auth", "otp"],
        ["api", "db"],
        ["api", "blob"],
        ["api", "ci"],
      ],
    },
    decisions: [
      {
        title: "Cookies over local storage for tokens",
        detail:
          "JWTs live in httpOnly cookies so a cross-site scripting bug in a dashboard cannot read them. The cost is a little more CORS and CSRF care on the API.",
      },
      {
        title: "A second OTP channel instead of a retry loop",
        detail:
          "The Twilio failure came from a malformed environment config. The fix restored SMS, and SendGrid email OTP was added so one provider can never block login again.",
      },
      {
        title: "Signed URLs for every document",
        detail:
          "Uploads go straight to Azure Blob Storage with short-lived signed URLs, so the API never proxies patient files and links expire on their own.",
      },
    ],
    metrics: [
      { value: "40+", label: "REST endpoints behind role-based access" },
      { value: "100%", label: "OTP delivery restored" },
      { value: "60+", label: "tests on every pull request" },
    ],
  },
  {
    slug: "skillledger",
    name: "SkillLedger",
    title: "SkillLedger: Multi-Role Career Verification Platform",
    hook: "How do you prove a career record hasn't been quietly edited?",
    lanes: ["fullstack", "backend", "cloud"],
    flagshipOf: "fullstack",
    status: "shipped",
    year: "2026",
    period: "2025 to 2026",
    featured: true,
    sim: "hashchain",
    links: [{ label: "GitHub", href: "https://github.com/mrudulaeluri29/skillledger" }],
    stack: [
      "Python",
      "FastAPI",
      "Flask",
      "React",
      "TypeScript",
      "PostgreSQL",
      "SQLAlchemy",
      "JWT",
      "Docker",
      "AWS ECS Fargate",
      "RDS",
      "Terraform",
      "GitHub Actions",
      "k6",
      "pytest",
    ],
    bullets: [
      "Built a multi-role career verification platform, first as a **Flask** API and then rebuilt as an async **FastAPI** service with a **React** and **TypeScript** frontend, with **JWT** auth and role-based access over a normalized 12-table **PostgreSQL** schema, holding p95 API latency under 80ms at 500 concurrent users in **k6** load tests",
      "Made tampering detectable by building **SHA-256 hash-chained** audit logs where any edited record breaks the chain, verified across 10,000 seeded records",
      "Took it to production on AWS with **Terraform** modules for a multi-AZ VPC, **ECS Fargate** and **RDS PostgreSQL**, standing the environment up from zero in under 12 minutes and shipping zero-downtime **blue-green deploys** through **GitHub Actions** in under 8 minutes",
    ],
    challenge:
      "A verified internship record is only worth something if nobody can quietly rewrite it later, including an administrator with database access. The platform needs tamper evidence, not just permissions. Then it has to leave the laptop: a VPC, a managed database and releases that never take the site down, all reproducible from a single command.",
    architecture: {
      nodes: [
        { id: "roles", label: "Students, mentors, admins, companies", why: "Four roles with different workflows share one record of truth." },
        { id: "ui", label: "React + TypeScript", why: "The frontend ships as a static bundle, which keeps the container image small." },
        { id: "ci", label: "GitHub Actions pipeline", why: "Tests, image build and a Terraform plan check run before any deploy can start." },
        { id: "tf", label: "Terraform modules + remote state", why: "The whole environment stands up from zero in under 12 minutes, with state locking so two applies never collide." },
        { id: "ecs", label: "ECS Fargate (blue-green)", why: "Two target groups let a release go live only after health checks pass." },
        { id: "k6", label: "k6 load tests", why: "Latency numbers come from a load test in the pipeline, not from a laptop." },
        { id: "api", label: "Async FastAPI + JWT", why: "Async handlers hold p95 under 80ms at 500 concurrent users, and JWT keeps the API stateless." },
        { id: "rbac", label: "Role-based access control", why: "Every route checks role before it touches a record, which is the first line of defense." },
        { id: "db", label: "RDS PostgreSQL (12 tables, multi-AZ)", why: "A normalized schema with constraints enforces integrity below the application layer, and a standby means a zone failure is not a data loss." },
        { id: "chain", label: "SHA-256 hash-chained audit log", why: "Each audit entry hashes the previous one, so editing any record breaks every later link." },
      ],
      edges: [
        ["roles", "ui"],
        ["ui", "api"],
        ["ci", "tf"],
        ["tf", "ecs"],
        ["ecs", "api"],
        ["k6", "api"],
        ["api", "rbac"],
        ["rbac", "db"],
        ["db", "chain"],
      ],
    },
    decisions: [
      {
        title: "Hash chains over row-level permissions alone",
        detail:
          "Permissions stop unauthorized edits. A hash chain makes any edit, authorized or not, visible after the fact, which is what a verifier actually needs.",
      },
      {
        title: "A normalized schema with database constraints",
        detail:
          "Twelve tables with foreign keys and checks mean a bug in the API cannot create an orphaned verification.",
      },
      {
        title: "Blue-green over rolling deploys",
        detail:
          "Blue-green makes a rollback a target group swap, which is the fastest way back when a release misbehaves.",
      },
      {
        title: "Terraform plan as a pull request gate",
        detail:
          "Every infrastructure change shows its plan in CI before it applies, so a typo cannot quietly recreate the database.",
      },
    ],
    metrics: [
      { value: "10,000", label: "seeded records verified through the hash chain" },
      { value: "<80ms", label: "p95 API latency at 500 concurrent users" },
      { value: "<12 min", label: "to stand up the environment from zero" },
      { value: "<8 min", label: "zero-downtime deploy time" },
    ],
  },
  {
    slug: "scalable-commerce-engine",
    name: "Scalable Commerce Engine",
    title: "Scalable Commerce Engine: Subscription Ordering and Fulfillment Platform",
    hook: "Orders keep coming in even when the shipping service goes down.",
    lanes: ["backend", "cloud"],
    status: "planned",
    year: "2026",
    period: "Jan 2026",
    stack: [
      "Java",
      "Spring Boot",
      "Kafka",
      "DynamoDB",
      "AWS SNS and SQS",
      "ECS Fargate",
      "Kubernetes",
      "JUnit",
      "Prometheus",
    ],
    bullets: [
      "Architected **Spring Boot** microservices for orders, inventory and fulfillment communicating over **Kafka**, sustaining 12K orders per minute at p99 under 150ms in load tests",
      "Recovered 99.5% of transient fulfillment failures without manual work by building a self-correcting scheduler that replays failed shipments from **SQS dead-letter queues** with **SNS** alerting",
      "Shipped zero-downtime rolling deploys on **Kubernetes**, backed by 300+ **JUnit** tests written test-first and **Prometheus** latency alerts",
    ],
    challenge:
      "Fulfillment depends on downstream services that fail for a few seconds at a time. Orders must keep being accepted during those blips, and every failed shipment must eventually be delivered without someone replaying it by hand.",
    architecture: {
      nodes: [
        { id: "orders", label: "Orders service", why: "Accepting an order only writes an event, so order intake never waits on fulfillment." },
        { id: "kafka", label: "Kafka", why: "An event log decouples the three services and absorbs bursts of 12K orders per minute." },
        { id: "inv", label: "Inventory service", why: "Inventory reacts to order events and publishes reservations, with no synchronous calls between services." },
        { id: "ful", label: "Fulfillment service", why: "Fulfillment is the part that talks to the outside world, so it is the part that fails." },
        { id: "dlq", label: "SQS dead-letter queue", why: "Failed shipments land in a queue instead of a log line someone has to notice." },
        { id: "sched", label: "Self-correcting scheduler", why: "The scheduler replays the dead-letter queue with backoff, recovering 99.5% of transient failures." },
        { id: "sns", label: "SNS alerting", why: "Only failures that survive replay page a human." },
        { id: "k8s", label: "Kubernetes + Prometheus", why: "Rolling deploys and latency alerts keep releases boring." },
      ],
      edges: [
        ["orders", "kafka"],
        ["kafka", "inv"],
        ["kafka", "ful"],
        ["ful", "dlq"],
        ["dlq", "sched"],
        ["sched", "ful"],
        ["sched", "sns"],
        ["k8s", "ful"],
      ],
    },
    decisions: [
      {
        title: "Events over synchronous calls between services",
        detail:
          "Orders publish to Kafka and move on. A slow or dead fulfillment service cannot slow order intake, which is what keeps p99 under 150ms at 12K orders per minute.",
      },
      {
        title: "Dead-letter queues plus a replayer, not retries in place",
        detail:
          "Retrying inline blocks a consumer. Moving failures to SQS and replaying them from a scheduler keeps the main path fast and makes every failure visible.",
      },
      {
        title: "Test-first for the failure paths",
        detail:
          "300+ JUnit tests were written before the code they test, with the replay and alerting paths covered as carefully as the happy path.",
      },
    ],
    metrics: [
      { value: "12K", label: "orders per minute at p99 under 150ms" },
      { value: "99.5%", label: "of transient fulfillment failures recovered automatically" },
      { value: "300+", label: "JUnit tests written test-first" },
    ],
  },
  {
    slug: "hotel-data-warehouse",
    name: "Hotel Data Warehouse",
    title: "Hotel Data Warehouse: ETL and Data Quality Pipeline",
    hook: "Bad data in a report is worse than no report.",
    lanes: ["dataeng"],
    status: "planned",
    year: "2025",
    period: "Nov 2025",
    stack: ["Python", "pandas", "Apache Airflow", "PostgreSQL", "AWS S3", "pytest"],
    bullets: [
      "Built an **Apache Airflow** ETL pipeline that loads 500,000+ hotel booking records per run from **S3** into **PostgreSQL** in under 90 seconds",
      "Removed 12% duplicate guest and booking rows that were inflating occupancy reports by **fuzzy matching** on names, dates and contact fields",
      "Caught 98% of injected violations before they reached reporting tables by writing 40+ **validation rules** for nulls, ranges, duplicates and referential integrity",
    ],
    challenge:
      "The same guest shows up as three different people with slightly different spellings, and occupancy reports count all three. The pipeline has to find those duplicates and block bad rows before anyone builds a chart on them.",
    architecture: {
      nodes: [
        { id: "s3", label: "S3 booking files", why: "Raw exports land in S3 so every run starts from an immutable snapshot." },
        { id: "airflow", label: "Airflow DAG", why: "Each stage is a task with retries, so a failed validation does not rerun the whole load." },
        { id: "extract", label: "pandas extract and clean", why: "Normalizing names, dates and contact fields happens before matching, which makes matching cheaper." },
        { id: "dedupe", label: "Fuzzy matching dedupe", why: "Exact matching missed the 12% of rows that were duplicates with typos." },
        { id: "rules", label: "40+ validation rules", why: "Nulls, ranges, duplicates and referential integrity each get explicit rules with explicit failure messages." },
        { id: "quarantine", label: "Rejected rows", why: "Bad rows are kept and labeled, so they can be fixed upstream instead of silently dropped." },
        { id: "pg", label: "PostgreSQL reporting tables", why: "Only rows that pass every rule reach the tables reports read from." },
      ],
      edges: [
        ["s3", "airflow"],
        ["airflow", "extract"],
        ["extract", "dedupe"],
        ["dedupe", "rules"],
        ["rules", "quarantine"],
        ["rules", "pg"],
      ],
    },
    decisions: [
      {
        title: "Fuzzy matching over exact keys",
        detail:
          "Guest records had no reliable identifier. Matching on a combination of name similarity, dates and contact fields found duplicates exact keys could not.",
      },
      {
        title: "Validate before load, not after",
        detail:
          "Rules run on the cleaned frame before anything is written, so reporting tables never contain a row that later has to be deleted.",
      },
      {
        title: "Injected violations as the test suite",
        detail:
          "The 98% catch rate comes from deliberately corrupted test inputs with known violations, which is the only honest way to measure a validator.",
      },
    ],
    metrics: [
      { value: "500K+", label: "records loaded per run in under 90 seconds" },
      { value: "12%", label: "duplicate rows removed" },
      { value: "98%", label: "of injected violations caught by 40+ rules" },
    ],
  },
  {
    slug: "ai-log-intelligence",
    name: "AI Log Intelligence",
    title: "AI Log Intelligence System: RAG-Powered Incident Analysis",
    hook: "It's 2 a.m., something broke, and there are 50,000 log lines a minute. What went wrong?",
    lanes: ["ai", "backend", "dataeng"],
    status: "planned",
    year: "2026",
    sim: "logstream",
    stack: ["Python", "FastAPI", "Kafka", "pgvector", "PostgreSQL", "Anthropic API", "Docker", "Grafana"],
    bullets: [
      "Built a streaming log analysis pipeline in **Python**, **Kafka** and **FastAPI** that ingests 50,000+ log lines per minute and flags 93% of injected failure patterns at under 2% false positives",
      "Fixed weak root-cause retrieval by benchmarking 12 chunking and embedding configs on 100 labeled incidents, then pairing semantic chunking with **hybrid search** in **pgvector** to raise top-3 root-cause accuracy from 58% to 85%",
      "Cut mean time to detect in staged incidents from 15 minutes to under 1 minute, with p95 answer latency under 1.5s, by streaming anomaly alerts and **RAG** summaries over past incidents and runbooks into **Grafana**",
    ],
    challenge:
      "Finding the one log line that explains an outage is a retrieval problem, and naive chunking retrieves the wrong lines. The pipeline has to detect anomalies in real time and then explain them using past incidents and runbooks.",
    architecture: {
      nodes: [
        { id: "logs", label: "Log producers", why: "Services write logs as they always did. Nothing changes upstream." },
        { id: "kafka", label: "Kafka", why: "A log topic absorbs 50,000+ lines per minute and lets detection and indexing consume at their own pace." },
        { id: "detect", label: "Anomaly detector", why: "Pattern and rate anomalies are flagged inline, which is where the under-1-minute detection time comes from." },
        { id: "chunk", label: "Semantic chunking + embeddings", why: "Chunking on log structure rather than fixed sizes is what moved top-3 accuracy from 58% to 85%." },
        { id: "pgv", label: "pgvector hybrid search", why: "Hybrid search combines keyword and vector matches, because error codes are exact and symptoms are fuzzy." },
        { id: "rag", label: "RAG summarizer (Anthropic API)", why: "The model only sees retrieved incidents and runbooks, so its answer is grounded in what actually happened before." },
        { id: "api", label: "FastAPI", why: "Alerts and answers are served over one API with p95 under 1.5s." },
        { id: "grafana", label: "Grafana", why: "The answer appears where the on-call engineer already is." },
      ],
      edges: [
        ["logs", "kafka"],
        ["kafka", "detect"],
        ["kafka", "chunk"],
        ["chunk", "pgv"],
        ["detect", "rag"],
        ["pgv", "rag"],
        ["rag", "api"],
        ["api", "grafana"],
      ],
    },
    decisions: [
      {
        title: "Benchmark retrieval before touching the prompt",
        detail:
          "Twelve chunking and embedding configs were scored on 100 labeled incidents. The retrieval change, not prompt work, is what fixed root-cause accuracy.",
      },
      {
        title: "Hybrid search over pure vector search",
        detail:
          "Error identifiers need exact matches and symptom descriptions need semantic ones. pgvector with a keyword component covers both in one query.",
      },
      {
        title: "Detection and explanation as separate stages",
        detail:
          "Anomalies are flagged by cheap streaming rules first. The LLM only runs on flagged windows, which keeps cost and latency bounded.",
      },
    ],
    metrics: [
      { value: "93%", label: "of injected failure patterns flagged, under 2% false positives" },
      { value: "58% to 85%", label: "top-3 root-cause accuracy" },
      { value: "<1 min", label: "mean time to detect, down from 15 minutes" },
    ],
  },
  {
    slug: "agentforge",
    name: "AgentForge",
    title: "AgentForge: Self-Improving Multi-Agent System with Evaluation Harness",
    hook: "The agent worked in the demo. Does it still work after you change the prompt?",
    lanes: ["ai", "ml"],
    status: "planned",
    year: "2026",
    period: "Feb 2026",
    stack: [
      "Python",
      "LangGraph",
      "Model Context Protocol (MCP)",
      "OpenAI and Anthropic APIs",
      "PostgreSQL",
      "pytest",
      "Streamlit",
    ],
    bullets: [
      "Built an evaluation harness in **Python** and **LangGraph** that runs tool-calling agents over 50 **MCP**-backed tasks and tracks success rate, tool-call accuracy, token cost and latency per run",
      "Raised task success from 62% to 87% by using the harness to find failure modes, then redesigning the agent as a **planner, executor and critic** loop",
      "Caught 14 regressions before merge and cut cost per task by 35% by gating every prompt change on the eval suite in **CI** and adding loop caps and tool-call caching",
    ],
    challenge:
      "An agent that passes a demo can fail on the next prompt edit, and nobody notices until a user does. Measuring agents has to be as automatic as running unit tests.",
    architecture: {
      nodes: [
        { id: "tasks", label: "50 MCP-backed tasks", why: "Tasks run against real tools over MCP, so success means the tool actually did the thing." },
        { id: "harness", label: "Evaluation harness", why: "One runner scores success, tool-call accuracy, token cost and latency for every run." },
        { id: "planner", label: "Planner", why: "Separating planning from execution made the failure modes visible in the harness." },
        { id: "executor", label: "Executor", why: "The executor only calls tools, with loop caps so a confused run cannot spend forever." },
        { id: "critic", label: "Critic", why: "The critic routes failed outputs back for revision, which is where most of the 62% to 87% gain came from." },
        { id: "cache", label: "Tool-call cache", why: "Repeated identical tool calls are served from cache, cutting cost per task by 35%." },
        { id: "db", label: "PostgreSQL run history", why: "Every run is stored, so regressions are diffs between runs rather than anecdotes." },
        { id: "ci", label: "CI gate + Streamlit", why: "Prompt changes cannot merge if the eval suite regresses. Streamlit shows the trend." },
      ],
      edges: [
        ["tasks", "harness"],
        ["harness", "planner"],
        ["planner", "executor"],
        ["executor", "cache"],
        ["executor", "critic"],
        ["critic", "planner"],
        ["harness", "db"],
        ["db", "ci"],
      ],
    },
    decisions: [
      {
        title: "Measure first, redesign second",
        detail:
          "The planner, executor and critic split was chosen because the harness showed where single-agent runs went wrong, not because it was fashionable.",
      },
      {
        title: "Eval suite as a merge gate",
        detail:
          "Treating prompt edits like code changes caught 14 regressions before they shipped.",
      },
      {
        title: "Loop caps and caching before cheaper models",
        detail:
          "Most wasted tokens came from repeated tool calls and runaway loops. Fixing those cut cost per task by 35% without changing the model.",
      },
    ],
    metrics: [
      { value: "62% to 87%", label: "task success rate" },
      { value: "14", label: "regressions caught before merge" },
      { value: "35%", label: "lower cost per task" },
    ],
  },
  {
    slug: "llm-inference-server",
    name: "LLM Inference Server",
    title: "LLM Inference Server: Batched, Cache-Aware Model Serving",
    hook: "Serving one user is easy. What about 32 at once on one GPU?",
    lanes: ["ml", "cloud"],
    flagshipOf: "ml",
    status: "planned",
    year: "2026",
    sim: "batching",
    stack: ["Python", "PyTorch", "FastAPI", "Docker", "Kubernetes", "Prometheus", "Grafana"],
    bullets: [
      "Built a **FastAPI** inference server in **PyTorch** with **dynamic request batching**, raising throughput 3.5x in tokens per second over single-request serving",
      "Cut time to first token by 40% by reusing **KV-cache** entries across requests that share a prompt prefix, holding p95 under 300ms at 32 concurrent streams",
      "Kept GPU utilization above 80% under bursty traffic by deploying on **Kubernetes** with token streaming and autoscaling on queue depth, monitored in **Prometheus**",
    ],
    challenge:
      "A GPU serving one request at a time sits mostly idle. Batching fixes utilization but hurts latency, and shared prompt prefixes are recomputed for every request unless the cache is designed for reuse.",
    architecture: {
      nodes: [
        { id: "clients", label: "32 concurrent streams", why: "Streaming clients want the first token fast and the rest steadily." },
        { id: "api", label: "FastAPI + token streaming", why: "Streaming lets the server batch internally while each client sees tokens as they are produced." },
        { id: "queue", label: "Request queue", why: "Queue depth is the signal for both batch formation and autoscaling." },
        { id: "batcher", label: "Dynamic batcher", why: "Requests are grouped within a short window, which is where the 3.5x throughput comes from." },
        { id: "kv", label: "Prefix-aware KV cache", why: "Requests sharing a system prompt reuse cached attention state, cutting time to first token by 40%." },
        { id: "model", label: "PyTorch model on GPU", why: "A single GPU can stay above 80% busy when batches are sized to it." },
        { id: "k8s", label: "Kubernetes autoscaler", why: "Scaling on queue depth reacts to bursts before latency does." },
        { id: "prom", label: "Prometheus + Grafana", why: "Utilization, queue depth and p95 are the three numbers that decide every tuning change." },
      ],
      edges: [
        ["clients", "api"],
        ["api", "queue"],
        ["queue", "batcher"],
        ["batcher", "kv"],
        ["kv", "model"],
        ["model", "api"],
        ["queue", "k8s"],
        ["model", "prom"],
      ],
    },
    decisions: [
      {
        title: "Dynamic batching with a short wait window",
        detail:
          "Waiting a few milliseconds to fill a batch costs a little latency per request and buys 3.5x throughput. The window is tuned against the p95 target.",
      },
      {
        title: "Share the KV cache by prefix, not by request",
        detail:
          "Most requests begin with the same system prompt. Caching attention state for that prefix is the single biggest time-to-first-token win.",
      },
      {
        title: "Autoscale on queue depth, not CPU",
        detail:
          "GPU utilization lags demand. Queue depth rises the instant traffic bursts, which gives the autoscaler time to add a replica.",
      },
    ],
    metrics: [
      { value: "3.5x", label: "throughput in tokens per second" },
      { value: "40%", label: "faster time to first token" },
      { value: ">80%", label: "GPU utilization under bursty traffic" },
    ],
  },
  {
    slug: "market-data-pipeline",
    name: "Real-Time Market Data Pipeline",
    title: "Real-Time Market Data Pipeline: Streaming Tick Ingestion and Quality Checks",
    hook: "100,000 price updates a second, and analysts need them queryable right now.",
    lanes: ["dataeng", "quant"],
    flagshipOf: "dataeng",
    status: "planned",
    year: "2026",
    sim: "candles",
    stack: ["Python", "Kafka", "ClickHouse", "Docker", "Grafana"],
    bullets: [
      "Streamed 100K market ticks per second through **Kafka** into **ClickHouse** with end-to-end p99 lag under 500ms",
      "Caught 99% of injected gaps, duplicates and price outliers before they reached analytics tables by building **streaming data quality checks** with a quarantine topic",
      "Answered range queries in under 50ms by materializing 1-second to 1-day **OHLCV rollups**, which feed the Event-Driven Backtester",
    ],
    challenge:
      "Ticks arrive out of order, duplicated and occasionally wrong. The pipeline has to keep up at 100K per second, reject the bad ones without stalling, and make the result queryable in milliseconds.",
    architecture: {
      nodes: [
        { id: "feed", label: "Tick producers", why: "A replayable feed makes the 100K per second rate reproducible." },
        { id: "kafka", label: "Kafka tick topic", why: "Partitioning by symbol keeps each symbol's ticks ordered." },
        { id: "qc", label: "Streaming quality checks", why: "Gaps, duplicates and outliers are detected per symbol as ticks flow, not in a nightly job." },
        { id: "quarantine", label: "Quarantine topic", why: "Bad ticks are kept for inspection instead of dropped, so the 99% catch rate can be audited." },
        { id: "ch", label: "ClickHouse", why: "A columnar store ingests at tick rate and answers range queries in under 50ms." },
        { id: "rollup", label: "OHLCV materialized views", why: "Rollups from 1 second to 1 day are precomputed so the backtester never scans raw ticks." },
        { id: "graf", label: "Grafana lag dashboard", why: "End-to-end p99 lag is the number that proves the pipeline is real-time." },
      ],
      edges: [
        ["feed", "kafka"],
        ["kafka", "qc"],
        ["qc", "quarantine"],
        ["qc", "ch"],
        ["ch", "rollup"],
        ["ch", "graf"],
      ],
    },
    decisions: [
      {
        title: "ClickHouse over a row store",
        detail:
          "Columnar storage and materialized views are what make range queries over millions of ticks answer in under 50ms.",
      },
      {
        title: "Quality checks in the stream",
        detail:
          "Checking ticks as they arrive keeps analytics tables clean at all times rather than clean after a batch job.",
      },
      {
        title: "A quarantine topic instead of a drop",
        detail:
          "Rejected ticks go to their own topic, so the quality rules themselves can be audited and tuned.",
      },
    ],
    metrics: [
      { value: "100K", label: "ticks per second with p99 lag under 500ms" },
      { value: "99%", label: "of injected gaps, duplicates and outliers caught" },
      { value: "<50ms", label: "range queries over OHLCV rollups" },
    ],
  },
  {
    slug: "restaurant-demand-forecasting",
    name: "Restaurant Demand Forecasting",
    title: "Restaurant Demand Forecasting: Time-Series Sales Prediction",
    hook: "How much should each store prep for tomorrow?",
    lanes: ["datasci"],
    flagshipOf: "datasci",
    status: "planned",
    year: "2026",
    stack: ["Python", "pandas", "LightGBM", "Prophet", "SHAP", "FastAPI", "React", "AWS"],
    bullets: [
      "Forecast daily demand across 45 locations from 2 years of sales data with **LightGBM**, reaching 12% MAPE against a 21% seasonal-naive baseline",
      "Improved accuracy around holidays and weather swings by engineering calendar, weather and event features, and ranked their impact with **SHAP**",
      "Served forecasts through **FastAPI** to a **React** dashboard on **AWS** with weekly automated retraining and drift checks",
    ],
    challenge:
      "Demand on a normal Tuesday is easy. Demand on a rainy holiday weekend is where stores over-prep or run out, and that is where a model has to earn its keep against a seasonal baseline.",
    architecture: {
      nodes: [
        { id: "sales", label: "2 years of sales, 45 locations", why: "Store-level history is the baseline every feature has to beat." },
        { id: "feat", label: "Calendar, weather, event features", why: "Holidays and weather are where the seasonal-naive baseline fails worst." },
        { id: "lgbm", label: "LightGBM model", why: "Gradient boosting handles mixed features and store effects without a model per store." },
        { id: "prophet", label: "Prophet baseline", why: "A seasonal baseline keeps the comparison honest: 12% MAPE only matters next to 21%." },
        { id: "shap", label: "SHAP rankings", why: "Store managers trust a forecast more when they can see why it moved." },
        { id: "api", label: "FastAPI + React on AWS", why: "A dashboard turns a model into a prep sheet someone can act on." },
        { id: "retrain", label: "Weekly retraining + drift checks", why: "Demand patterns shift, so the model retrains on a schedule and alerts when inputs drift." },
      ],
      edges: [
        ["sales", "feat"],
        ["feat", "lgbm"],
        ["sales", "prophet"],
        ["lgbm", "shap"],
        ["lgbm", "api"],
        ["retrain", "lgbm"],
      ],
    },
    decisions: [
      {
        title: "One global model over one per store",
        detail:
          "A single LightGBM model with store features learns from all 45 locations at once, which matters most for stores with thin history.",
      },
      {
        title: "Report MAPE against a real baseline",
        detail:
          "12% MAPE is only meaningful because the seasonal-naive baseline scores 21% on the same data.",
      },
      {
        title: "Retrain on a schedule, alert on drift",
        detail:
          "Weekly retraining keeps the model current, and drift checks catch input changes that retraining alone would hide.",
      },
    ],
    metrics: [
      { value: "12%", label: "MAPE against a 21% seasonal-naive baseline" },
      { value: "45", label: "locations forecast daily" },
      { value: "Weekly", label: "automated retraining with drift checks" },
    ],
  },
  {
    slug: "database-storage-engine",
    name: "Database Storage Engine",
    title: "Database Storage Engine: B+ Tree, Buffer Pool and WAL in C++",
    hook: "The database says your write succeeded, then the power goes out. Is the data still there?",
    lanes: ["systems", "backend"],
    flagshipOf: "systems",
    status: "planned",
    year: "2026",
    sim: "btree",
    stack: ["C++", "CMake", "GoogleTest", "Google Benchmark"],
    bullets: [
      "Built a disk-based **B+ tree** storage engine in **C++** handling 200K inserts per second over 1M keys",
      "Survived crashes with zero lost committed transactions across 1,000 kill tests by implementing **write-ahead logging** with redo recovery",
      "Reached a 92% buffer pool hit rate on a skewed workload by implementing **LRU-K** eviction, benchmarked against plain LRU with **Google Benchmark**",
    ],
    challenge:
      "A write is only durable if it survives the process being killed between the acknowledgment and the disk flush. The engine has to recover to exactly the committed state, every time, while staying fast.",
    architecture: {
      nodes: [
        { id: "api", label: "Key-value API", why: "Insert, get and range scan are the whole surface, so the hard parts are all underneath." },
        { id: "wal", label: "Write-ahead log", why: "Logging before writing pages is what makes a kill test survivable." },
        { id: "bp", label: "Buffer pool (LRU-K)", why: "LRU-K resists scans polluting the cache, reaching a 92% hit rate on skewed workloads." },
        { id: "btree", label: "B+ tree pages", why: "Sorted leaves with sibling links make range scans sequential on disk." },
        { id: "disk", label: "Page file on disk", why: "Fixed-size pages map cleanly to disk blocks and to the buffer pool." },
        { id: "recovery", label: "Redo recovery", why: "On startup the log is replayed, which is how 1,000 kill tests end with zero lost commits." },
        { id: "bench", label: "GoogleTest + Google Benchmark", why: "Every eviction policy change is measured against plain LRU, not assumed." },
      ],
      edges: [
        ["api", "wal"],
        ["api", "bp"],
        ["bp", "btree"],
        ["btree", "disk"],
        ["wal", "disk"],
        ["wal", "recovery"],
        ["recovery", "btree"],
        ["bench", "bp"],
      ],
    },
    decisions: [
      {
        title: "Redo-only logging",
        detail:
          "Pages are only written after their log records are durable, so recovery never has to undo anything. Simpler recovery is easier to prove correct.",
      },
      {
        title: "LRU-K over plain LRU",
        detail:
          "Tracking the last K accesses keeps hot pages resident through a scan. The benchmark against plain LRU shows the cost is worth it.",
      },
      {
        title: "Kill tests as the durability proof",
        detail:
          "The process is killed at random points 1,000 times and recovery is checked against committed state, which is the test that matters.",
      },
    ],
    metrics: [
      { value: "200K", label: "inserts per second over 1M keys" },
      { value: "0", label: "lost committed transactions across 1,000 kill tests" },
      { value: "92%", label: "buffer pool hit rate with LRU-K" },
    ],
  },
  {
    slug: "lob-matching-engine",
    name: "LOB Matching Engine",
    title: "LOB Matching Engine: Low-Latency Order Book in C++",
    hook: "Two orders arrive at the same price a few nanoseconds apart. Who gets filled first?",
    lanes: ["quant", "systems"],
    flagshipOf: "quant",
    featured: true,
    status: "planned",
    year: "2026",
    sim: "orderbook",
    stack: ["C++", "CMake", "GoogleTest", "Google Benchmark"],
    bullets: [
      "Built a **limit order book** in **C++** with **price-time priority** that matches 2M orders per second",
      "Kept median match latency at 150ns and p99 under 1 microsecond by using cache-friendly data structures and zero heap allocation on the hot path",
      "Verified matching correctness on 10K randomized order sequences checked against a reference implementation",
    ],
    challenge:
      "At two million orders per second there is no budget for a heap allocation, a cache miss or a lock. Priority has to be exact and the book has to be correct under every sequence of orders and cancels.",
    architecture: {
      nodes: [
        { id: "in", label: "Order and cancel stream", why: "Orders and cancels arrive interleaved, and both must be O(1) or close to it." },
        { id: "book", label: "Price levels (bid and ask)", why: "Price levels are stored in contiguous arrays so the best price is one load away." },
        { id: "fifo", label: "Time-priority queues per level", why: "Intrusive FIFO lists give exact time priority without allocation." },
        { id: "match", label: "Matching loop", why: "Crossing orders walk the opposite side from the best level, with no heap use on the hot path." },
        { id: "pool", label: "Preallocated order pool", why: "All orders live in a pool allocated at startup, which is how p99 stays under 1 microsecond." },
        { id: "ref", label: "Reference implementation", why: "A slow, obviously correct book checks 10K randomized sequences against the fast one." },
        { id: "bench", label: "Google Benchmark", why: "Median and tail latency are measured per operation, not per batch." },
      ],
      edges: [
        ["in", "book"],
        ["book", "fifo"],
        ["fifo", "match"],
        ["pool", "fifo"],
        ["match", "ref"],
        ["match", "bench"],
      ],
    },
    decisions: [
      {
        title: "Arrays over maps for price levels",
        detail:
          "A sorted map is flexible but cache-hostile. Contiguous levels around the best price keep the hot path in L1.",
      },
      {
        title: "No allocation after startup",
        detail:
          "A preallocated order pool removes the allocator from the latency distribution entirely, which is what makes the p99 predictable.",
      },
      {
        title: "Differential testing against a reference",
        detail:
          "The fast book is checked against a simple one on 10K random sequences, so performance work cannot silently break priority.",
      },
    ],
    metrics: [
      { value: "2M", label: "orders matched per second" },
      { value: "150ns", label: "median match latency, p99 under 1 microsecond" },
      { value: "10K", label: "randomized sequences verified against a reference" },
    ],
  },
  {
    slug: "event-driven-backtester",
    name: "Event-Driven Backtester",
    title: "Event-Driven Backtester: Realistic Strategy Simulation",
    hook: "Most backtests look amazing because they quietly cheat. How do you make sure yours doesn't?",
    lanes: ["quant", "datasci"],
    status: "planned",
    year: "2026",
    stack: ["Python", "pandas", "NumPy", "SciPy", "Matplotlib", "pytest"],
    bullets: [
      "Built an **event-driven backtester** in **Python** with transaction costs, slippage and position limits, running 10 years of daily data on 500 tickers in under 30s",
      "Prevented **look-ahead bias** with walk-forward validation and a test suite that fails any strategy that reads future data",
      "Reported Sharpe, max drawdown, turnover and 99% **VaR** for each strategy, with VaR validated by a **Kupiec** backtest",
    ],
    challenge:
      "A vectorized backtest can accidentally use tomorrow's close to decide today's trade. An event-driven design makes that structurally impossible, as long as the tests prove it.",
    architecture: {
      nodes: [
        { id: "data", label: "Daily bars, 500 tickers, 10 years", why: "Data is replayed one event at a time, so a strategy only ever sees the past." },
        { id: "events", label: "Event queue", why: "Market, signal, order and fill events flow in time order, which is the point of event-driven design." },
        { id: "strategy", label: "Strategy", why: "Strategies react to events and cannot index into future rows." },
        { id: "exec", label: "Execution with costs and slippage", why: "Fills include transaction costs, slippage and position limits, so results stay honest." },
        { id: "portfolio", label: "Portfolio and risk", why: "Sharpe, max drawdown, turnover and 99% VaR are computed from the fill history." },
        { id: "walk", label: "Walk-forward validation", why: "Parameters are fit on one window and tested on the next, which exposes overfitting." },
        { id: "tests", label: "Look-ahead test suite + Kupiec", why: "A test plants future data and fails any strategy that reads it. Kupiec checks VaR is calibrated." },
      ],
      edges: [
        ["data", "events"],
        ["events", "strategy"],
        ["strategy", "exec"],
        ["exec", "portfolio"],
        ["portfolio", "walk"],
        ["tests", "strategy"],
        ["tests", "portfolio"],
      ],
    },
    decisions: [
      {
        title: "Event-driven over vectorized",
        detail:
          "Vectorized backtests are faster and easier to cheat with. Event-driven simulation makes look-ahead a bug the tests can catch.",
      },
      {
        title: "Costs on by default",
        detail:
          "Transaction costs, slippage and position limits cannot be switched off, so no result is reported without them.",
      },
      {
        title: "Validate VaR, not just report it",
        detail:
          "A Kupiec backtest checks that 99% VaR is breached about 1% of the time, which turns a risk number into a tested claim.",
      },
    ],
    metrics: [
      { value: "<30s", label: "for 10 years of daily data on 500 tickers" },
      { value: "0", label: "tolerance for look-ahead: the suite fails any strategy that reads the future" },
      { value: "99%", label: "VaR validated by a Kupiec backtest" },
    ],
  },
  {
    slug: "carryover",
    name: "Carryover",
    title: "Carryover: Adaptive Life-Skill Coaching AI",
    hook: "How do you help someone get unstuck without making them depend on the help?",
    lanes: ["ai", "datasci"],
    status: "shipped",
    year: "2026",
    period: "Nov 2026",
    stack: ["Python", "pandas", "NumPy", "FastAPI", "[LLM provider]"],
    bullets: [
      "Generated a simulated usage dataset of 5,000 sessions across 12 life-skill tasks in **Python** and **pandas**, modeling where autistic adults stall and how often they need help, for partner organization First Place AZ",
      "Solved over-prompting by building **help-selection logic** that picks the lightest effective prompt at each stuck point, resolving 72% of stalls on the first prompt",
      "Reduced prompts per task by 45% over 30 simulated sessions per user by designing **fading rules** that step help down as success streaks grow, served through a **FastAPI** service",
    ],
    challenge:
      "Too much help teaches dependence and too little leaves someone stuck. The coach has to pick the lightest prompt that works at each stuck point, then step help down as the person succeeds on their own.",
    architecture: {
      nodes: [
        { id: "tasks", label: "12 life-skill tasks", why: "Each task is a sequence of steps with known stuck points, which is what makes stalls measurable." },
        { id: "sim", label: "Session simulator (5,000 sessions)", why: "Simulated users let the help logic be tuned before it touches a real person." },
        { id: "detect", label: "Stuck-point detector", why: "A stall is a step that has not completed in time, so detection is simple and explainable." },
        { id: "select", label: "Help-selection logic", why: "Prompts are ordered from lightest to heaviest and the first one that works wins." },
        { id: "fade", label: "Fading rules", why: "Success streaks step the default help level down, which is how prompts per task fell 45%." },
        { id: "api", label: "FastAPI service", why: "The partner app calls one endpoint per step and gets back the prompt level to show." },
        { id: "partner", label: "First Place AZ", why: "The partner organization defines the tasks and reviews the prompt ladder." },
      ],
      edges: [
        ["tasks", "sim"],
        ["sim", "detect"],
        ["detect", "select"],
        ["select", "fade"],
        ["fade", "api"],
        ["partner", "tasks"],
      ],
    },
    decisions: [
      {
        title: "Lightest effective prompt first",
        detail: "Starting with the least intrusive prompt and escalating only on failure resolves most stalls without taking over.",
      },
      {
        title: "Fade on streaks, not on time",
        detail: "Help steps down after consecutive successes rather than after a fixed number of sessions, so it adapts to each person.",
      },
      {
        title: "Simulate before deploying",
        detail: "A simulated dataset is the only way to test over-prompting and fading rules safely before real sessions.",
      },
    ],
    metrics: [
      { value: "72%", label: "of stalls resolved on the first prompt" },
      { value: "45%", label: "fewer prompts per task over 30 sessions" },
      { value: "5,000", label: "simulated sessions across 12 tasks" },
    ],
  },
  {
    slug: "freebie-radar",
    name: "Freebie Radar",
    title: "Freebie Radar: iMessage AI Opportunity Finder",
    hook: "Free food, paid studies and scholarships are all over campus. Students just never hear about them.",
    lanes: ["ai", "fullstack"],
    status: "shipped",
    year: "2026",
    period: "Oct 2026, DevHacks 2026",
    links: [
      { label: "GitHub", href: "https://github.com/mrudulaeluri29/aureon" },
      { label: "Live web app", href: "https://student-agents.onrender.com" },
    ],
    stack: ["Python", "Cubbie Skill platform", "iMessage", "SunDevilCentral calendar feed", "ASU college pages", "Email and Canvas"],
    bullets: [
      "Built an **iMessage AI skill** on the Cubbie platform that aggregates listings from 8 campus sources into one ranked feed of 300+ opportunities for ASU students",
      "Turned messy, unstructured listings into searchable items with an **LLM extraction** step that normalizes date, location and eligibility, answering student questions in under 3s",
      "Placed 2nd in the DevHacks 2026 Cubbie track with a 4-person team by shipping a working demo students could text live during public voting",
    ],
    challenge:
      "Opportunities are scattered across calendars, club emails, Canvas and a dozen college websites, and most expire within days. The skill has to find them, keep only what fits the student, and text it before it is gone.",
    architecture: {
      nodes: [
        { id: "text", label: "Student texts Cubbie", why: "iMessage is where students already are, so there is no app to install." },
        { id: "profile", label: "Profile (major, year, campus, diet)", why: "Asked once and remembered, so every reply is filtered to the student." },
        { id: "feed", label: "SunDevilCentral feed script", why: "The public calendar has no free-food tag, so the script reads titles and descriptions for food." },
        { id: "web", label: "ASU college and scholarship pages", why: "Paid programs open to any major are often posted by one college, so all 14 are checked." },
        { id: "mail", label: "Email and Canvas", why: "Club emails and study recruitment live in the student's own accounts, connected to Cubbie." },
        { id: "filter", label: "Filter: fits, not expired, not a scam", why: "Every find must be free or pay the student, and anything asking for a fee or a password is dropped." },
        { id: "seen", label: "De-duplicate (seen.py)", why: "A weekly digest must never repeat an item, so sent finds are tracked." },
        { id: "reply", label: "Reply: up to 3 finds per category", why: "Short lines with a link each keep the message readable on a phone." },
      ],
      edges: [
        ["text", "profile"],
        ["profile", "filter"],
        ["feed", "filter"],
        ["web", "filter"],
        ["mail", "filter"],
        ["filter", "seen"],
        ["seen", "reply"],
      ],
    },
    decisions: [
      {
        title: "A skill, not a backend",
        detail: "No API keys and no server. Sources are read through Cubbie's own abilities, so nothing leaves the student's account.",
      },
      {
        title: "The student decides",
        detail: "The skill never signs up, applies or emails on its own, and it never answers study screening questions about health or background.",
      },
      {
        title: "Sources, not guesses",
        detail: "Every find carries its link, and hidden opportunities quote the sentence that shows the student qualifies.",
      },
    ],
    metrics: [
      { value: "300+", label: "opportunities in one ranked feed from 8 sources" },
      { value: "<3s", label: "to answer a student question" },
      { value: "2nd", label: "place, DevHacks 2026 Cubbie track" },
    ],
  },
  {
    slug: "linux-kernel-modules",
    name: "Linux Kernel Modules",
    title: "Linux Kernel Modules: Raw Block Access over ioctl and a Zombie Process Reaper",
    hook: "One module hands user space raw blocks of a USB drive. The other hunts zombie processes from inside the kernel.",
    lanes: ["systems"],
    status: "shipped",
    year: "2026",
    period: "Feb 2026",
    links: [
      { label: "ioctl block module", href: "https://github.com/mrudulaeluri29/linux-kernel-ioctl-module" },
      { label: "Zombie process killer", href: "https://github.com/mrudulaeluri29/linux-zombie-process-killer" },
    ],
    stack: ["C", "Linux Kernel", "ioctl", "Character devices", "BIO block layer", "Kernel Threads", "Semaphores and mutexes", "Make", "QEMU"],
    bullets: [
      "Wrote two loadable **Linux kernel modules** in **C**: a character device that exposes raw block reads and writes on a USB drive to user space through **ioctl**, and a zombie process reaper built as a **producer-consumer** system of kernel threads",
      "Made arbitrary-size, arbitrary-offset user requests safe for the block layer by validating and copying each request into kernel memory, then splitting it into 512-byte **BIO** operations submitted synchronously while tracking the device offset across calls",
      "Kept the reaper race-free under concurrent consumers with counting **semaphores** for empty and full slots and a **mutex** around the shared buffer, verified through structured kernel logs across [METRIC] load and unload cycles in **QEMU**",
    ],
    challenge:
      "Kernel code has no safety net: a bad pointer or a missed lock takes down the machine. One module has to move user buffers through the block layer correctly, and the other has to let several kernel threads share one buffer without a race.",
    architecture: {
      nodes: [
        { id: "user", label: "User space program", why: "Disk utilities need raw block access that filesystems do not give them." },
        { id: "cdev", label: "Character device /dev/kmod", why: "A char device with an ioctl handler is the simplest stable interface into the kernel." },
        { id: "validate", label: "Validate and copy_from_user", why: "Every request is copied into kernel memory before anything touches the device." },
        { id: "bio", label: "Split into 512-byte BIOs", why: "The block layer works in sectors, so large requests become a loop of fixed-size operations." },
        { id: "usb", label: "USB block device /dev/sdb", why: "Tested against a virtual USB disk so a bug cannot destroy real data." },
        { id: "producer", label: "Producer kthread (scans for zombies)", why: "A single scanner walks the process list every 250ms for a target user id." },
        { id: "buffer", label: "Bounded buffer (semaphores + mutex)", why: "Empty and full semaphores bound the buffer and the mutex guards the indices." },
        { id: "consumers", label: "Consumer kthreads (signal parent)", why: "Consumers send SIGKILL to the parent so the kernel can reap the zombie." },
      ],
      edges: [
        ["user", "cdev"],
        ["cdev", "validate"],
        ["validate", "bio"],
        ["bio", "usb"],
        ["producer", "buffer"],
        ["buffer", "consumers"],
      ],
    },
    decisions: [
      {
        title: "Synchronous BIO submission",
        detail: "Each 512-byte operation waits for completion before the next, which is slower but keeps ordering and error handling obvious.",
      },
      {
        title: "Semaphores for counting, a mutex for the indices",
        detail: "The classic bounded-buffer pattern, implemented with kernel primitives, so the reasoning about races is the textbook one.",
      },
      {
        title: "Module parameters over recompiles",
        detail: "Consumer count, buffer size and target user id are load-time parameters, which made testing different configurations quick.",
      },
    ],
    metrics: [
      { value: "512 B", label: "per BIO operation, split from arbitrary-size requests" },
      { value: "2", label: "loadable modules, each with its own repo" },
      { value: "[METRIC]", label: "load and unload cycles verified in QEMU" },
    ],
  },
  {
    slug: "transformer-training-at-scale",
    name: "Transformer Training at Scale",
    title: "Transformer Training at Scale",
    hook: "Training transformer models at scale. Full write-up coming soon.",
    lanes: ["ml"],
    status: "planned",
    year: "2026",
    // Placeholder entry: the write-up, stack, numbers and diagram are still to come.
    stack: [],
    bullets: ["Write-up coming soon.", "Write-up coming soon.", "Write-up coming soon."],
    challenge: "Write-up coming soon.",
    architecture: { nodes: [], edges: [] },
    decisions: [],
    metrics: [],
  },
  {
    slug: "rap-sheet",
    name: "Rap Sheet",
    title: "Rap Sheet",
    hook: "Full write-up coming soon.",
    lanes: ["ai", "fullstack", "datasci"],
    status: "shipped",
    year: "2026",
    // Placeholder entry: the write-up, stack, numbers and diagram are still to come.
    stack: [],
    bullets: ["Write-up coming soon.", "Write-up coming soon.", "Write-up coming soon."],
    challenge: "Write-up coming soon.",
    architecture: { nodes: [], edges: [] },
    decisions: [],
    metrics: [],
  },
];
