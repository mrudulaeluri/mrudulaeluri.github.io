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
    slug: "clinical-rag-planner",
    name: "Clinical RAG Planner",
    title: "Cost-Aware Retrieval Planning for Clinical RAG",
    hook: "A clinical question could hit a database, a vector index or a knowledge graph. Which ones are worth paying for?",
    lanes: ["ai", "ml", "datasci"],
    status: "in-progress",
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
    lanes: ["ai", "ml"],
    status: "in-progress",
    year: "2026",
    period: "CSE 598, Arizona State University",
    noPublicCode: true,
    stack: ["RAG", "Vector search", "Indexing", "Caching", "LLM serving"],
    bullets: [
      "Surveying the systems side of **retrieval-augmented generation** for CSE 598 at ASU: how **retrieval**, **indexing**, **caching** and **serving** decisions shape a production pipeline",
      "Comparing the design choices at each stage on three axes together, **latency**, **cost** and **answer quality**, instead of on answer quality alone",
      "Organizing the literature by pipeline stage, so the tradeoffs for one part of the system can be read without the rest",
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
    featured: true,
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
    slug: "membership-portal",
    name: "Membership Portal",
    title: "Membership Portal: Subscription Management Web App",
    hook: "Members want to pause, skip and switch plans whenever they like. Billing has to stay right every time.",
    lanes: ["fullstack"],
    status: "shipped",
    year: "2025",
    period: "Oct 2025",
    stack: [
      "TypeScript",
      "React",
      "Node.js",
      "Express",
      "GraphQL",
      "PostgreSQL",
      "Stripe API",
      "AWS Lambda",
      "Jest",
      "Cypress",
    ],
    bullets: [
      "Built a subscription portal in **React** and **TypeScript** on a Node.js **GraphQL** API where members choose plans, pause or skip deliveries and change billing cadence, with role-based access across 3 tiers",
      "Kept billing state consistent across 1,000+ simulated plan changes by processing **Stripe webhooks** idempotently on **AWS Lambda**, acknowledging each in under 200ms",
      "Cut manual regression passes from half a day to 10 minutes by automating 120+ **Jest** and **Cypress** tests in CI at 88% coverage",
    ],
    challenge:
      "Stripe delivers webhooks at least once and sometimes out of order. If a pause and a plan switch arrive twice or swapped, the member's billing state has to end up exactly where they expect.",
    architecture: {
      nodes: [
        { id: "ui", label: "React + TypeScript portal", why: "Plan changes are a few clicks, so the UI optimistically reflects them and reconciles on webhook." },
        { id: "gql", label: "Node.js GraphQL API", why: "One schema serves member, staff and admin views with role checks in resolvers." },
        { id: "db", label: "PostgreSQL", why: "Subscription state is relational: members, plans, tiers and an event log." },
        { id: "stripe", label: "Stripe", why: "Stripe owns the money. The portal owns what the member sees and can change." },
        { id: "lambda", label: "AWS Lambda webhook handler", why: "A tiny, stateless handler scales with webhook bursts and acknowledges in under 200ms." },
        { id: "ci", label: "Jest + Cypress in CI", why: "120+ tests replaced a half-day manual regression pass." },
      ],
      edges: [
        ["ui", "gql"],
        ["gql", "db"],
        ["gql", "stripe"],
        ["stripe", "lambda"],
        ["lambda", "db"],
        ["gql", "ci"],
      ],
    },
    decisions: [
      {
        title: "Idempotent webhook processing",
        detail:
          "Each Stripe event id is recorded before any state change, so a redelivered event is a no-op and an out-of-order one resolves to the latest subscription state.",
      },
      {
        title: "Acknowledge fast, reconcile after",
        detail:
          "The Lambda handler persists the event and returns in under 200ms, which keeps Stripe from retrying and lets reconciliation happen on its own schedule.",
      },
      {
        title: "End-to-end tests for the money paths",
        detail:
          "Cypress covers pause, skip and switch flows and Jest covers the webhook state machine, so the 88% coverage number is weighted toward what can go wrong.",
      },
    ],
    metrics: [
      { value: "1,000+", label: "simulated plan changes with consistent billing state" },
      { value: "<200ms", label: "webhook acknowledgment" },
      { value: "88%", label: "test coverage across 120+ tests" },
    ],
  },
  {
    slug: "skillledger",
    name: "SkillLedger",
    title: "SkillLedger: Multi-Role Career Verification Platform",
    hook: "How do you prove a career record hasn't been quietly edited?",
    lanes: ["backend"],
    status: "shipped",
    year: "2025",
    period: "May 2025",
    links: [{ label: "GitHub", href: "https://github.com/mrudulaeluri29/skillledger" }],
    stack: ["Python", "Flask", "PostgreSQL", "SQLAlchemy", "Docker Compose", "JWT", "pytest"],
    bullets: [
      "Designed a multi-role verification API in **Flask** with **JWT** auth and **role-based access control** over a normalized 12-table **PostgreSQL** schema",
      "Made tampering detectable by building **SHA-256 hash-chained** audit logs where any edited record breaks the chain, verified across 10,000 seeded records",
      "Reached 90% coverage with 60+ **pytest** API tests and containerized web, database and worker services with **Docker Compose** for one-command setup",
    ],
    challenge:
      "A verified internship record is only worth something if nobody can quietly rewrite it later, including an administrator with database access. The platform needs tamper evidence, not just permissions.",
    architecture: {
      nodes: [
        { id: "roles", label: "Students, mentors, admins, companies", why: "Four roles with different workflows share one record of truth." },
        { id: "api", label: "Flask API + JWT", why: "JWT keeps the API stateless so the web, database and worker services scale separately." },
        { id: "rbac", label: "Role-based access control", why: "Every route checks role before it touches a record, which is the first line of defense." },
        { id: "db", label: "PostgreSQL (12 tables)", why: "A normalized schema with constraints enforces integrity below the application layer." },
        { id: "chain", label: "SHA-256 hash-chained audit log", why: "Each audit entry hashes the previous one, so editing any record breaks every later link." },
        { id: "worker", label: "Worker service", why: "Chain verification over 10,000 records runs off the request path." },
        { id: "compose", label: "Docker Compose", why: "One command stands up web, database and worker for reviewers and tests." },
      ],
      edges: [
        ["roles", "api"],
        ["api", "rbac"],
        ["rbac", "db"],
        ["db", "chain"],
        ["worker", "chain"],
        ["compose", "api"],
        ["compose", "worker"],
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
        title: "Tests at the API boundary",
        detail:
          "60+ pytest tests exercise routes with real role tokens, which catches authorization mistakes that unit tests would miss.",
      },
    ],
    metrics: [
      { value: "10,000", label: "seeded records verified through the hash chain" },
      { value: "12", label: "tables in the normalized schema" },
      { value: "90%", label: "coverage from 60+ API tests" },
    ],
  },
  {
    slug: "skillledger-v2",
    name: "SkillLedger v2",
    title: "SkillLedger v2: Cloud-Deployed Career Verification Platform",
    hook: 'Taking a working app from "runs on my laptop" to production on AWS.',
    lanes: ["fullstack", "cloud"],
    flagshipOf: "fullstack",
    status: "in-progress",
    year: "2026",
    sim: "hashchain",
    stack: [
      "FastAPI",
      "React",
      "TypeScript",
      "PostgreSQL",
      "Docker",
      "AWS ECS Fargate",
      "RDS",
      "Terraform",
      "GitHub Actions",
      "k6",
    ],
    bullets: [
      "Rebuilt SkillLedger as an async **FastAPI** service with a **React** and **TypeScript** frontend, holding p95 API latency under 80ms at 500 concurrent users in **k6** load tests",
      "Provisioned the full environment as code with **Terraform** modules for a multi-AZ VPC, **ECS Fargate** and **RDS PostgreSQL**, standing it up from zero in under 12 minutes with remote state locking",
      "Shipped zero-downtime releases through a **GitHub Actions** pipeline with tests, image builds, Terraform plan checks and **blue-green deploys**, keeping deploy time under 8 minutes at 85% test coverage",
    ],
    challenge:
      "The original SkillLedger works on one machine. Production means a VPC, a managed database, containers that restart on their own and releases that never take the site down, all reproducible from a single command.",
    architecture: {
      nodes: [
        { id: "ui", label: "React + TypeScript", why: "The frontend ships as a static bundle, which keeps the container image small." },
        { id: "api", label: "Async FastAPI", why: "Async handlers hold p95 under 80ms at 500 concurrent users without extra instances." },
        { id: "ecs", label: "ECS Fargate (blue-green)", why: "Two target groups let a release go live only after health checks pass." },
        { id: "rds", label: "RDS PostgreSQL (multi-AZ)", why: "A managed database with a standby means a zone failure is not a data loss." },
        { id: "tf", label: "Terraform modules + remote state", why: "The whole environment stands up from zero in under 12 minutes, with state locking so two applies never collide." },
        { id: "ci", label: "GitHub Actions pipeline", why: "Tests, image build and a Terraform plan check run before any deploy can start." },
        { id: "k6", label: "k6 load tests", why: "Latency numbers come from a load test in the pipeline, not from a laptop." },
      ],
      edges: [
        ["ui", "api"],
        ["api", "ecs"],
        ["ecs", "rds"],
        ["tf", "ecs"],
        ["tf", "rds"],
        ["ci", "tf"],
        ["ci", "ecs"],
        ["k6", "api"],
      ],
    },
    decisions: [
      {
        title: "Fargate over self-managed EC2",
        detail:
          "Serverless containers remove patching and capacity planning. The tradeoff is less control over the host, which this service does not need.",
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
    status: "shipped",
    year: "2026",
    period: "Jan 2026",
    featured: true,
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
    slug: "hotel-data-validation",
    name: "Hotel Data Validation System",
    title: "Hotel Data Validation System: ETL and Data Quality Pipeline",
    hook: "Bad data in a report is worse than no report.",
    lanes: ["dataeng"],
    status: "shipped",
    year: "2025",
    period: "Nov 2025",
    featured: true,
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
    slug: "autodiff-engine",
    name: "Autodiff Engine",
    title: "Reverse-mode Autodiff Engine",
    hook: "What does PyTorch actually do when you call backward()?",
    lanes: ["ml"],
    status: "shipped",
    year: "2026",
    period: "Fall 2026, CSE 598",
    noPublicCode: true,
    stack: ["Python", "NumPy", "pytest"],
    bullets: [
      "Implemented **reverse-mode automatic differentiation** over a dynamic computational graph in **Python** and **NumPy**, with topological-sort backpropagation, passing all 20 autograder tests",
      "Verified every gradient against finite differences to within 1e-6 across 1,000 randomized test graphs",
      "Trained a small MLP end to end on the engine, matching **PyTorch's** loss curve within 1% on MNIST",
    ],
    challenge:
      "Every operation has to record enough about itself to be differentiated later, in the right order, with gradients accumulating correctly when a value is used more than once.",
    architecture: {
      nodes: [
        { id: "tensor", label: "Tensor with grad and parents", why: "Each value remembers the operation that made it, which is what makes the graph dynamic." },
        { id: "ops", label: "Ops with local derivatives", why: "Every op knows only its own derivative, and the chain rule does the rest." },
        { id: "graph", label: "Dynamic computational graph", why: "The graph is built as Python runs, so control flow in the model just works." },
        { id: "topo", label: "Topological sort", why: "Reverse topological order guarantees a node's gradient is complete before it flows to its parents." },
        { id: "back", label: "Backpropagation", why: "Gradients accumulate with addition, which handles values used in several places." },
        { id: "check", label: "Finite-difference checks", why: "Comparing against numeric derivatives on 1,000 random graphs catches sign and shape mistakes." },
        { id: "mlp", label: "MLP on MNIST", why: "Training a real model is the end-to-end test that the pieces compose." },
      ],
      edges: [
        ["tensor", "ops"],
        ["ops", "graph"],
        ["graph", "topo"],
        ["topo", "back"],
        ["back", "check"],
        ["back", "mlp"],
      ],
    },
    decisions: [
      {
        title: "Dynamic graph over static tape",
        detail:
          "Building the graph during the forward pass, the way PyTorch does, means Python control flow in a model needs no special handling.",
      },
      {
        title: "Accumulate, never assign, gradients",
        detail:
          "A tensor used twice receives two gradient contributions. Adding them is the difference between a correct engine and one that trains almost right.",
      },
      {
        title: "Numeric gradients as ground truth",
        detail:
          "Finite differences are slow but obviously correct, which makes them the right oracle for 1,000 randomized graphs.",
      },
    ],
    metrics: [
      { value: "20/20", label: "autograder tests passing" },
      { value: "1e-6", label: "gradient tolerance against finite differences" },
      { value: "1,000", label: "randomized test graphs" },
    ],
  },
  {
    slug: "ai-log-intelligence",
    name: "AI Log Intelligence",
    title: "AI Log Intelligence System: RAG-Powered Incident Analysis",
    hook: "It's 2 a.m., something broke, and there are 50,000 log lines a minute. What went wrong?",
    lanes: ["ai", "backend", "dataeng"],
    flagshipOf: "ai",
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
    slug: "verascore",
    name: "VeraScore",
    title: "VeraScore: LLM Hallucination Detection and Verification Engine",
    hook: "The model sounds completely confident. Is it actually telling the truth?",
    lanes: ["ai", "ml"],
    status: "planned",
    year: "2026",
    period: "Sep 2026",
    stack: ["Python", "PyTorch", "Hugging Face Transformers", "FastAPI", "sentence-transformers", "FAISS", "Docker"],
    bullets: [
      "Built a multi-signal hallucination detection engine in **Python**, **PyTorch** and **Hugging Face Transformers** that scores LLM answers for faithfulness against source context, served through **FastAPI** in **Docker**",
      "Closed the blind spot of single-signal checkers, which miss fluent, on-topic fabrications, by combining **semantic entailment** classification, **self-consistency sampling** and **contradiction detection** over evidence retrieved with **FAISS** into one score",
      "Reached 89% detection precision and 84% recall on held-out cases by curating and labeling a 200-example benchmark of grounded and hallucinated responses",
    ],
    challenge:
      "The most dangerous hallucinations are fluent and on topic, so a single check like entailment passes them. Catching them takes several independent signals that fail in different ways.",
    architecture: {
      nodes: [
        { id: "answer", label: "LLM answer + source context", why: "The engine scores an answer against the context it was supposed to use." },
        { id: "faiss", label: "FAISS evidence retrieval", why: "Pulling the most relevant evidence spans first keeps the classifiers focused on what matters." },
        { id: "entail", label: "Semantic entailment classifier", why: "Does the evidence support each claim? This is the strongest single signal and still misses fluent fabrications." },
        { id: "consist", label: "Self-consistency sampling", why: "An answer the model cannot reproduce across samples is more likely invented." },
        { id: "contra", label: "Contradiction detection", why: "Catching claims that conflict with the evidence covers the case entailment misses." },
        { id: "score", label: "Combined faithfulness score", why: "Three signals combined into one number are easier to threshold and explain than three dials." },
        { id: "api", label: "FastAPI in Docker", why: "A containerized API makes the checker a drop-in step in any LLM pipeline." },
      ],
      edges: [
        ["answer", "faiss"],
        ["faiss", "entail"],
        ["faiss", "contra"],
        ["answer", "consist"],
        ["entail", "score"],
        ["consist", "score"],
        ["contra", "score"],
        ["score", "api"],
      ],
    },
    decisions: [
      {
        title: "Several weak signals over one strong one",
        detail:
          "Entailment, self-consistency and contradiction detection fail on different inputs. Combining them is what closes the fluent fabrication blind spot.",
      },
      {
        title: "A hand-labeled benchmark",
        detail:
          "The 89% precision and 84% recall numbers come from a curated 200-example set with held-out cases, because synthetic hallucinations are too easy.",
      },
      {
        title: "Retrieval before classification",
        detail:
          "FAISS narrows the context to relevant evidence so the classifiers compare claims to the right spans instead of the whole document.",
      },
    ],
    metrics: [
      { value: "89%", label: "detection precision on held-out cases" },
      { value: "84%", label: "recall" },
      { value: "200", label: "hand-labeled benchmark examples" },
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
    slug: "feature-store",
    name: "Feature Store",
    title: "Feature Store: Offline and Online Features with Point-in-Time Correctness",
    hook: "Your model looked great in training and failed in production. Was it secretly reading the future?",
    lanes: ["ml", "dataeng"],
    status: "planned",
    year: "2026",
    stack: ["Python", "FastAPI", "Redis", "DuckDB", "Parquet", "PostgreSQL", "Apache Airflow"],
    bullets: [
      "Built offline (**Parquet** and **DuckDB**) and online (**Redis**) feature stores fed by a single **Airflow** materialization pipeline, serving online features at p99 under 10ms",
      "Eliminated label leakage by implementing **point-in-time joins** over 10M rows, verified with zero leaks in a dedicated test suite",
      "Held offline-to-online feature skew under 0.5%, measured by nightly parity checks, by computing both stores from one shared feature definition",
    ],
    challenge:
      "A training set built with a naive join quietly includes information that did not exist at prediction time. The store has to reconstruct exactly what was known at each timestamp, and serve the same values online.",
    architecture: {
      nodes: [
        { id: "defs", label: "Shared feature definitions", why: "One definition computes both stores, which is what keeps skew under 0.5%." },
        { id: "airflow", label: "Airflow materialization", why: "A single scheduled pipeline writes offline and online stores in the same run." },
        { id: "parquet", label: "Parquet + DuckDB offline store", why: "Columnar files and an in-process engine make 10M-row point-in-time joins fast and cheap." },
        { id: "pit", label: "Point-in-time join", why: "Each training row only sees feature values with timestamps before its label time." },
        { id: "redis", label: "Redis online store", why: "Latest feature values in memory serve at p99 under 10ms." },
        { id: "api", label: "FastAPI serving", why: "Models fetch online features through one endpoint with a stable schema." },
        { id: "parity", label: "Nightly parity checks", why: "Comparing offline and online values every night turns skew into a number instead of a surprise." },
      ],
      edges: [
        ["defs", "airflow"],
        ["airflow", "parquet"],
        ["airflow", "redis"],
        ["parquet", "pit"],
        ["redis", "api"],
        ["parquet", "parity"],
        ["redis", "parity"],
      ],
    },
    decisions: [
      {
        title: "DuckDB over a warehouse for the offline store",
        detail:
          "Point-in-time joins over Parquet run in-process with no cluster to manage, which fits a store this size and keeps tests fast.",
      },
      {
        title: "One definition, two stores",
        detail:
          "Writing feature logic once and materializing it twice removes the most common source of training-serving skew.",
      },
      {
        title: "A leak test suite, not a code review",
        detail:
          "Leakage is verified with tests that plant future-dated values and assert they never appear in a training row.",
      },
    ],
    metrics: [
      { value: "<10ms", label: "p99 online feature latency" },
      { value: "0", label: "leaks across point-in-time joins over 10M rows" },
      { value: "<0.5%", label: "offline-to-online skew" },
    ],
  },
  {
    slug: "collaborative-board",
    name: "Real-Time Collaborative Board",
    title: "Real-Time Collaborative Board: Multiplayer Whiteboard with CRDTs",
    hook: "Two people drag the same sticky note at the same time. Who wins?",
    lanes: ["fullstack", "backend"],
    status: "planned",
    year: "2026",
    stack: ["TypeScript", "React", "Node.js", "WebSockets", "Yjs", "Redis", "PostgreSQL", "Playwright"],
    bullets: [
      "Built a multiplayer whiteboard in **React**, **TypeScript** and **Node.js** with **WebSocket** sync and live presence, supporting 50 concurrent editors per board at p95 sync latency under 100ms",
      "Resolved conflicting edits and offline reconnects by modeling board state as **Yjs CRDTs**, merging with zero lost changes across 500 randomized conflict tests",
      "Scaled across multiple server instances with **Redis pub-sub** and covered every sync path with 40+ **Playwright** end-to-end tests in CI",
    ],
    challenge:
      "Concurrent edits, dropped connections and users coming back online with stale state all have to converge to the same board, with nobody's work lost and nobody asked to resolve a conflict by hand.",
    architecture: {
      nodes: [
        { id: "react", label: "React board UI", why: "The UI renders from the CRDT document, so every change is a document update." },
        { id: "yjs", label: "Yjs CRDT document", why: "CRDTs merge concurrent edits deterministically, which is what makes conflicts disappear." },
        { id: "ws", label: "WebSocket sync + presence", why: "A persistent connection carries both document updates and cursor presence." },
        { id: "node", label: "Node.js sync servers", why: "Stateless servers can be added as boards and editors grow." },
        { id: "redis", label: "Redis pub-sub", why: "Updates fan out across server instances so two editors on different servers still see each other." },
        { id: "pg", label: "PostgreSQL snapshots", why: "Periodic document snapshots make reloads fast and keep history durable." },
        { id: "pw", label: "Playwright end-to-end tests", why: "40+ browser tests drive real concurrent sessions, which unit tests cannot simulate." },
      ],
      edges: [
        ["react", "yjs"],
        ["yjs", "ws"],
        ["ws", "node"],
        ["node", "redis"],
        ["node", "pg"],
        ["pw", "react"],
      ],
    },
    decisions: [
      {
        title: "CRDTs over operational transforms",
        detail:
          "Yjs handles offline edits and reconnects without a central ordering server, and the 500 randomized conflict tests exercise exactly that.",
      },
      {
        title: "Redis pub-sub for horizontal scale",
        detail:
          "Servers do not need to share memory. Publishing updates through Redis keeps every instance equivalent.",
      },
      {
        title: "Browser-level tests for sync",
        detail:
          "Sync bugs show up between two real browsers, so the test suite opens two and checks they converge.",
      },
    ],
    metrics: [
      { value: "50", label: "concurrent editors per board at p95 under 100ms" },
      { value: "0", label: "lost changes across 500 randomized conflict tests" },
      { value: "40+", label: "Playwright end-to-end tests" },
    ],
  },
  {
    slug: "url-shortener",
    name: "URL Shortener",
    title: "URL Shortener with Analytics: High-Throughput Link Service",
    hook: "A link goes viral. Can the service take the spike, and would you even know if it couldn't?",
    lanes: ["cloud", "backend"],
    flagshipOf: "cloud",
    status: "planned",
    year: "2026",
    sim: "cache",
    stack: [
      "Go",
      "PostgreSQL",
      "Redis",
      "Docker",
      "AWS ECS Fargate",
      "OpenTelemetry",
      "Prometheus",
      "Grafana",
      "Jaeger",
      "k6",
    ],
    bullets: [
      "Built a **Go** link service on **AWS ECS Fargate** handling 10K redirects per second at p99 under 20ms in **k6** load tests, with a 95% **Redis** cache hit rate",
      "Protected the service from hot keys and abusive clients with **token-bucket rate limiting** per API key, keeping legitimate error rates under 0.1% during simulated traffic spikes",
      "Detected injected latency regressions within 2 minutes by instrumenting the service with **OpenTelemetry** tracing and defining **SLOs** with multi-window burn-rate alerts in **Prometheus** and **Grafana**",
    ],
    challenge:
      "One viral link concentrates traffic on a single key, and one abusive client can look like a viral link. The service has to stay fast through both and tell you within minutes when it is not.",
    architecture: {
      nodes: [
        { id: "edge", label: "Clients + k6 load", why: "Spikes are simulated with k6 so the numbers come from traffic, not guesses." },
        { id: "rl", label: "Token-bucket rate limiter", why: "Per-key buckets stop abusive clients without touching legitimate ones, keeping error rates under 0.1%." },
        { id: "go", label: "Go redirect service", why: "Go handles 10K redirects per second on small Fargate tasks." },
        { id: "redis", label: "Redis cache", why: "A 95% hit rate means most redirects never reach the database." },
        { id: "pg", label: "PostgreSQL", why: "Links and click analytics live in a durable store behind the cache." },
        { id: "otel", label: "OpenTelemetry + Jaeger", why: "Traces show which hop added latency when a regression is injected." },
        { id: "slo", label: "SLOs + burn-rate alerts", why: "Multi-window burn-rate alerts page on real error budget loss, not on one slow minute." },
        { id: "graf", label: "Prometheus + Grafana", why: "Latency and hit rate are dashboards, so a regression is visible within 2 minutes." },
      ],
      edges: [
        ["edge", "rl"],
        ["rl", "go"],
        ["go", "redis"],
        ["redis", "pg"],
        ["go", "otel"],
        ["otel", "graf"],
        ["graf", "slo"],
      ],
    },
    decisions: [
      {
        title: "Cache in front, database behind",
        detail:
          "Redirects are read-heavy and tolerate a little staleness, so Redis answers 95% of them and PostgreSQL stays small and calm.",
      },
      {
        title: "Rate limit by API key, not by IP",
        detail:
          "Token buckets per key separate one abusive client from many legitimate ones behind the same network.",
      },
      {
        title: "Burn-rate alerts over static thresholds",
        detail:
          "Alerting on error budget burn across two windows catches sustained regressions fast while ignoring blips.",
      },
    ],
    metrics: [
      { value: "10K", label: "redirects per second at p99 under 20ms" },
      { value: "95%", label: "Redis cache hit rate" },
      { value: "<2 min", label: "to detect an injected latency regression" },
    ],
  },
  {
    slug: "queryscope",
    name: "QueryScope",
    title: "QueryScope: SQL Workload Analyzer and Benchmarking Toolkit",
    hook: "Which of your queries is actually slow, and why?",
    lanes: ["dataeng"],
    status: "planned",
    year: "2026",
    stack: ["Python", "SQL", "PostgreSQL", "DuckDB", "TPC-H", "pg_stat_statements", "Docker", "Grafana", "pytest"],
    bullets: [
      "Built a SQL workload analyzer in **Python** that replays captured workloads on **TPC-H** at scale factor 10 (60M+ rows) and ranks the costliest JOINs from **EXPLAIN ANALYZE** plans",
      "Cut p95 latency on 22 queries by 47% with index and query-rewrite recommendations, and flagged 9 plan regressions between **PostgreSQL** versions",
      "Showed **DuckDB** running aggregate scans 8x faster than PostgreSQL in a reproducible benchmark, documenting when columnar storage is worth it",
    ],
    challenge:
      "Slow queries hide behind averages, and a plan that was fine on one PostgreSQL version can regress on the next. The toolkit has to replay a real workload, explain where time goes and recommend changes it can prove.",
    architecture: {
      nodes: [
        { id: "capture", label: "pg_stat_statements capture", why: "Real workloads come from what the database already records, not from synthetic queries." },
        { id: "tpch", label: "TPC-H at scale factor 10", why: "60M+ rows make join costs visible in a way a sample dataset never would." },
        { id: "replay", label: "Workload replayer", why: "Replaying the same workload before and after a change is the only fair comparison." },
        { id: "explain", label: "EXPLAIN ANALYZE parser", why: "Plan trees reveal which JOIN is costly, not just which query is slow." },
        { id: "rec", label: "Index and rewrite recommender", why: "Recommendations are verified by replay, which is how the 47% p95 reduction is measured." },
        { id: "duck", label: "DuckDB comparison", why: "Running the same aggregates in a columnar engine shows when the 8x is worth a second system." },
        { id: "graf", label: "Grafana reports", why: "Regressions between versions are charted so they are hard to miss." },
      ],
      edges: [
        ["capture", "replay"],
        ["tpch", "replay"],
        ["replay", "explain"],
        ["explain", "rec"],
        ["rec", "replay"],
        ["replay", "duck"],
        ["replay", "graf"],
      ],
    },
    decisions: [
      {
        title: "Replay over micro-benchmarks",
        detail:
          "Measuring a captured workload end to end catches interactions between queries that isolated benchmarks miss.",
      },
      {
        title: "Rank by plan cost, not query time",
        detail:
          "Parsing EXPLAIN ANALYZE finds the costliest JOIN inside a query, which is where an index actually helps.",
      },
      {
        title: "Document when columnar loses",
        detail:
          "The DuckDB comparison records the workloads where it does not win, so the recommendation is honest.",
      },
    ],
    metrics: [
      { value: "47%", label: "lower p95 latency across 22 queries" },
      { value: "9", label: "plan regressions flagged between PostgreSQL versions" },
      { value: "8x", label: "faster aggregate scans in DuckDB" },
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
    slug: "ab-testing-platform",
    name: "A/B Testing Platform",
    title: "A/B Testing Platform: Experiment Design and Analysis",
    hook: "The new button got 3% more clicks. Is that real, or just noise?",
    lanes: ["datasci"],
    flagshipOf: "datasci",
    status: "planned",
    year: "2026",
    sim: "abtest",
    stack: ["Python", "SciPy", "statsmodels", "pandas", "PostgreSQL", "Streamlit"],
    bullets: [
      "Built an experimentation platform in **Python** and **statsmodels** with **power analysis** and sample size tools, so experiments launch with 80% power at the target minimum detectable effect",
      "Cut required sample size by 35% on simulated product metrics by implementing **CUPED** variance reduction with pre-experiment covariates",
      "Held the false positive rate at 5% across 10K simulated A/A tests while still allowing early stopping, by adding **sequential testing** with alpha spending",
    ],
    challenge:
      "Peeking at an experiment early inflates false positives, and waiting for a fixed sample size wastes weeks. The platform has to let teams stop early while keeping the false positive rate where they think it is.",
    architecture: {
      nodes: [
        { id: "design", label: "Power analysis + sample size", why: "An experiment that cannot detect its target effect should not launch." },
        { id: "assign", label: "Assignment + logging (PostgreSQL)", why: "Randomization and exposure logs are the raw material for every test." },
        { id: "cuped", label: "CUPED variance reduction", why: "Pre-experiment covariates explain noise that is not the treatment, cutting sample size by 35%." },
        { id: "seq", label: "Sequential test with alpha spending", why: "Spending alpha across looks is what keeps false positives at 5% with early stopping." },
        { id: "aa", label: "10K simulated A/A tests", why: "A/A tests are the proof: with no real effect, 5% of them should still look significant and no more." },
        { id: "ui", label: "Streamlit dashboard", why: "Teams read results with confidence bands, not raw p-values." },
      ],
      edges: [
        ["design", "assign"],
        ["assign", "cuped"],
        ["cuped", "seq"],
        ["seq", "aa"],
        ["seq", "ui"],
      ],
    },
    decisions: [
      {
        title: "Sequential testing instead of a no-peeking rule",
        detail:
          "People peek anyway. Alpha spending makes peeking safe, which is more honest than pretending it does not happen.",
      },
      {
        title: "CUPED before bigger samples",
        detail:
          "Variance reduction with pre-experiment data costs nothing at runtime and cut required samples by 35%.",
      },
      {
        title: "A/A simulations as the acceptance test",
        detail:
          "The platform is validated on 10K experiments with no real effect, where the only correct answer is 5% false positives.",
      },
    ],
    metrics: [
      { value: "80%", label: "power at the target minimum detectable effect" },
      { value: "35%", label: "smaller required sample size with CUPED" },
      { value: "5%", label: "false positive rate across 10K A/A tests" },
    ],
  },
  {
    slug: "restaurant-demand-forecasting",
    name: "Restaurant Demand Forecasting",
    title: "Restaurant Demand Forecasting: Time-Series Sales Prediction",
    hook: "How much should each store prep for tomorrow?",
    lanes: ["datasci"],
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
    slug: "slaballoc",
    name: "SlabAlloc",
    title: "SlabAlloc: Multithreaded Memory Allocator",
    hook: "Why does malloc slow down when 16 threads hit it at once?",
    lanes: ["systems"],
    status: "planned",
    year: "2026",
    stack: ["C++", "Linux", "pthreads", "perf", "Valgrind", "ThreadSanitizer", "gdb", "Google Benchmark"],
    bullets: [
      "Built a multithreaded **slab allocator** in **C++** with per-thread caches, running 2.3x faster than glibc malloc at 16 threads",
      "Cut L1 cache misses by 38%, measured with **perf**, by laying out slabs so hot objects share cache lines",
      "Caught 4 data races before release by running **ThreadSanitizer** and **Valgrind** in CI on every change",
    ],
    challenge:
      "A single global heap lock serializes every thread. Per-thread caches fix that but introduce their own problems: memory stranded in idle threads, false sharing and races that only appear under load.",
    architecture: {
      nodes: [
        { id: "threads", label: "16 threads", why: "The benchmark matches the contention level where glibc malloc slows down." },
        { id: "tcache", label: "Per-thread caches", why: "Most allocations are served without any lock, which is where the 2.3x comes from." },
        { id: "slabs", label: "Size-class slabs", why: "Fixed-size slots per class make allocation a pointer bump and free a push." },
        { id: "layout", label: "Cache-line-aware layout", why: "Hot objects placed on shared cache lines cut L1 misses by 38%." },
        { id: "central", label: "Central slab pool", why: "Idle threads return slabs here so memory is not stranded." },
        { id: "os", label: "mmap from the OS", why: "Slabs come from the OS in large chunks, so system calls are rare." },
        { id: "ci", label: "ThreadSanitizer + Valgrind in CI", why: "Four races were caught by tooling, not by users." },
      ],
      edges: [
        ["threads", "tcache"],
        ["tcache", "slabs"],
        ["slabs", "layout"],
        ["tcache", "central"],
        ["central", "os"],
        ["ci", "tcache"],
      ],
    },
    decisions: [
      {
        title: "Per-thread caches with a central pool",
        detail:
          "Thread-local caches remove the global lock from the fast path. A central pool keeps memory from being stranded when a thread goes idle.",
      },
      {
        title: "Measure cache behavior with perf, not intuition",
        detail:
          "The slab layout was changed until perf showed L1 misses down 38%, which is how layout decisions should be made.",
      },
      {
        title: "Sanitizers on every change",
        detail:
          "ThreadSanitizer and Valgrind run in CI because allocator races are impossible to find by reading code.",
      },
    ],
    metrics: [
      { value: "2.3x", label: "faster than glibc malloc at 16 threads" },
      { value: "38%", label: "fewer L1 cache misses" },
      { value: "4", label: "data races caught before release" },
    ],
  },
  {
    slug: "lob-matching-engine",
    name: "LOB Matching Engine",
    title: "LOB Matching Engine: Low-Latency Order Book in C++",
    hook: "Two orders arrive at the same price a few nanoseconds apart. Who gets filled first?",
    lanes: ["quant", "systems"],
    flagshipOf: "quant",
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
    slug: "options-pricing-engine",
    name: "Options Pricing Engine",
    title: "Options Pricing Engine: C++ Pricer with Python Bindings",
    hook: "Three ways to price the same option. Do they agree?",
    lanes: ["quant"],
    status: "planned",
    year: "2026",
    stack: ["C++", "pybind11", "Python", "NumPy", "GoogleTest"],
    bullets: [
      "Implemented **Black-Scholes**, binomial tree and **Monte Carlo** pricers in **C++** with Python bindings through **pybind11**, computing all five Greeks",
      "Converged the binomial price to Black-Scholes within $0.01 at 500 steps, verified across 1,000 randomized contracts",
      "Priced with 1M Monte Carlo paths in under 0.5s and cut variance by 50% with **antithetic variates**",
    ],
    challenge:
      "Three pricing methods should agree on the same contract, and when they do not, one of them has a bug. The engine has to be fast enough in C++ and convenient enough in Python for a researcher to actually use.",
    architecture: {
      nodes: [
        { id: "py", label: "Python API (pybind11)", why: "Researchers call the pricers from NumPy without touching C++." },
        { id: "bs", label: "Black-Scholes closed form", why: "The analytic price is the reference the other two methods are checked against." },
        { id: "bin", label: "Binomial tree (500 steps)", why: "A lattice handles early exercise and converges to Black-Scholes within $0.01." },
        { id: "mc", label: "Monte Carlo (1M paths)", why: "Simulation prices path-dependent payoffs the other methods cannot." },
        { id: "anti", label: "Antithetic variates", why: "Pairing each path with its mirror halves the variance at no extra cost." },
        { id: "greeks", label: "Five Greeks", why: "Delta, gamma, vega, theta and rho are computed in the same pass as the price." },
        { id: "tests", label: "GoogleTest, 1,000 random contracts", why: "Agreement across methods on random contracts is the correctness proof." },
      ],
      edges: [
        ["py", "bs"],
        ["py", "bin"],
        ["py", "mc"],
        ["mc", "anti"],
        ["bs", "greeks"],
        ["bin", "tests"],
        ["mc", "tests"],
        ["bs", "tests"],
      ],
    },
    decisions: [
      {
        title: "C++ core, Python surface",
        detail:
          "The hot loops live in C++ for speed and pybind11 exposes them, so a researcher gets both a fast pricer and a NumPy-friendly API.",
      },
      {
        title: "Cross-check methods against each other",
        detail:
          "Binomial and Monte Carlo prices are tested against Black-Scholes on 1,000 random contracts, which catches bugs in any one method.",
      },
      {
        title: "Antithetic variates before more paths",
        detail:
          "Halving variance is cheaper than doubling paths, and it keeps 1M-path pricing under half a second.",
      },
    ],
    metrics: [
      { value: "$0.01", label: "binomial convergence to Black-Scholes at 500 steps" },
      { value: "<0.5s", label: "for 1M Monte Carlo paths" },
      { value: "50%", label: "variance reduction with antithetic variates" },
    ],
  },
  {
    slug: "carryover",
    name: "Carryover",
    title: "Carryover: Adaptive Life-Skill Coaching AI",
    hook: "How do you help someone get unstuck without making them depend on the help?",
    lanes: ["ai", "datasci"],
    status: "in-progress",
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
    period: "Oct 2026",
    links: [{ label: "GitHub", href: "https://github.com/mrudulaeluri29/aureon" }],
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
    slug: "student-agents",
    name: "Student Agents",
    title: "Student Agents: Personal Opportunity Agents for Students",
    hook: "Every student gets an agent that finds free food, paid studies and scholarships, and shares them only with the friends they pick.",
    lanes: ["ai", "fullstack"],
    status: "shipped",
    year: "2026",
    period: "Oct 2026, DevHacks Track 2",
    links: [{ label: "Live", href: "https://student-agents.onrender.com" }],
    stack: ["[confirm from repo: backend]", "[confirm from repo: frontend]", "Email OTP sign-in", "Render"],
    bullets: [
      "Built Student Agents, the Freebie Radar team's web app where each student gets a personal agent that finds free food, paid studies, hidden internships and scholarships, live at student-agents.onrender.com [confirm your part of the build]",
      "[Hard problem: describe the one difficult piece, for example sharing finds with chosen friends without exposing anyone's schedule]",
      "Shipped for DevHacks 2026 Track 2 with .edu email sign-in and a six digit code [METRIC: users, finds or demo results]",
    ],
    challenge:
      "Finds are only useful if friends hear about them, but nobody wants their schedule visible. The app has to let each student's agent share finds with chosen friends while keeping everything else private. [Confirm the details of what you built.]",
    architecture: {
      nodes: [
        { id: "signin", label: ".edu email sign-in (6 digit code)", why: "Limiting sign-in to school email keeps the agent network to real students." },
        { id: "agent", label: "Per-student agent", why: "Each student has their own agent, so finds are filtered to that student first." },
        { id: "finds", label: "Finds: food, studies, internships, scholarships", why: "The same four categories as Freebie Radar, reused here." },
        { id: "friends", label: "Friends you pick", why: "Sharing is opt-in per friend, which is what keeps schedules private." },
        { id: "web", label: "Web app on Render", why: "A hosted web app made the demo testable by judges during voting. [confirm stack]" },
      ],
      edges: [
        ["signin", "agent"],
        ["agent", "finds"],
        ["finds", "friends"],
        ["agent", "web"],
      ],
    },
    decisions: [
      {
        title: "Friends, not feeds",
        detail: "Finds go to people the student chooses rather than a public board, so sharing stays personal. [confirm]",
      },
      {
        title: "School email as the gate",
        detail: "A .edu code login is lighter than passwords and keeps the network to students. [confirm]",
      },
    ],
    metrics: [
      { value: "[METRIC]", label: "students or finds during the demo" },
      { value: "4", label: "categories of finds" },
      { value: "Track 2", label: "DevHacks 2026" },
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
    stack: ["C", "Linux kernel", "ioctl", "Character devices", "BIO block layer", "Kernel threads", "Semaphores and mutexes", "Make", "QEMU"],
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
    slug: "pairs-trading-research",
    name: "Pairs Trading Research",
    title: "Pairs Trading Research: Cointegration Study",
    hook: "Two stocks have moved together for years. Can you trade the moments they drift apart?",
    lanes: ["quant", "datasci"],
    status: "planned",
    year: "2026",
    stack: ["Python", "statsmodels", "pandas", "Event-Driven Backtester"],
    bullets: [
      "Screened 500 stock pairs with **Engle-Granger cointegration** tests and selected 15 stable pairs from in-sample data",
      "Backtested a **z-score mean-reversion** strategy out of sample with realistic costs on the Event-Driven Backtester, reporting Sharpe of [X] and max drawdown of [X]%",
      "Showed how the edge decays as transaction costs rise, in a written research report published on the portfolio",
    ],
    challenge:
      "Pairs that look cointegrated in sample often fall apart out of sample. The study has to separate real mean reversion from luck, and report the result honestly even when it is weak.",
    architecture: {
      nodes: [
        { id: "universe", label: "500 candidate pairs", why: "A wide screen is needed because most pairs fail the cointegration test." },
        { id: "eg", label: "Engle-Granger tests", why: "A standard two-step test keeps the method simple and reproducible." },
        { id: "select", label: "15 stable pairs (in sample)", why: "Selection happens only on in-sample data so the out-of-sample test is clean." },
        { id: "signal", label: "Z-score mean-reversion signal", why: "Trading the spread's z-score is the simplest rule that captures drift and reversion." },
        { id: "bt", label: "Event-Driven Backtester", why: "Costs, slippage and look-ahead protection come from the backtester built for this." },
        { id: "report", label: "Research report", why: "The write-up shows how the edge decays with costs, which is the honest result." },
      ],
      edges: [
        ["universe", "eg"],
        ["eg", "select"],
        ["select", "signal"],
        ["signal", "bt"],
        ["bt", "report"],
      ],
    },
    decisions: [
      {
        title: "Strict in-sample and out-of-sample split",
        detail: "Pairs are chosen on one window and traded on the next, so the reported numbers are not fit to the data they are tested on.",
      },
      {
        title: "Report the weak result if it is weak",
        detail: "Quant interviewers trust honest research more than a suspiciously high Sharpe ratio.",
      },
    ],
    metrics: [
      { value: "500", label: "pairs screened with cointegration tests" },
      { value: "15", label: "stable pairs selected in sample" },
      { value: "[X]", label: "out-of-sample Sharpe ratio" },
    ],
  },
  {
    slug: "fastboot",
    name: "FastBoot",
    title: "FastBoot: MicroVM Startup Latency Profiler",
    hook: "A microVM should boot in the time it takes to blink. Where do the milliseconds go?",
    lanes: ["systems"],
    status: "planned",
    year: "2026",
    stack: ["C++", "Linux KVM API", "eBPF", "perf", "userfaultfd", "mmap", "CMake", "Google Benchmark"],
    bullets: [
      "Built a microVM startup profiler in **C++** on the **Linux KVM API** with **eBPF** and perf, breaking cold start into per-phase latency",
      "Cut cold start from 820ms to 140ms by restoring from snapshots with lazy paging through **userfaultfd** and mmap",
      "Held p99 startup under 180ms at 64 concurrent VMs, benchmarked with Google Benchmark",
    ],
    challenge:
      "A cold start spends its time in places nobody measures: kernel boot, device setup, page faults. The profiler has to attribute every millisecond to a phase, then remove the biggest one.",
    architecture: {
      nodes: [
        { id: "kvm", label: "KVM API harness", why: "Driving KVM directly exposes every phase of VM creation to timing." },
        { id: "ebpf", label: "eBPF and perf probes", why: "Probes attribute time to phases without changing the VM's code path." },
        { id: "phases", label: "Per-phase latency breakdown", why: "You cannot cut what you cannot see, so attribution comes first." },
        { id: "snap", label: "Snapshot restore", why: "Restoring memory state skips kernel boot, the largest phase." },
        { id: "uffd", label: "Lazy paging via userfaultfd", why: "Pages load on first touch, so restore cost scales with what the VM uses." },
        { id: "bench", label: "Google Benchmark at 64 VMs", why: "Tail latency under concurrency is the number that matters for a fleet." },
      ],
      edges: [
        ["kvm", "ebpf"],
        ["ebpf", "phases"],
        ["phases", "snap"],
        ["snap", "uffd"],
        ["uffd", "bench"],
      ],
    },
    decisions: [
      {
        title: "Measure phases before optimizing",
        detail: "Attribution with eBPF and perf points at kernel boot as the dominant phase, which is what justifies snapshots.",
      },
      {
        title: "Lazy paging over full restore",
        detail: "userfaultfd loads only touched pages, trading a few page faults for a much faster start.",
      },
    ],
    metrics: [
      { value: "820ms to 140ms", label: "cold start with snapshot restore" },
      { value: "<180ms", label: "p99 startup at 64 concurrent VMs" },
      { value: "64", label: "concurrent VMs benchmarked" },
    ],
  },
];
