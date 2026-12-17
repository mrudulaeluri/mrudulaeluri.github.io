/**
 * Content of the resume, used by the /resume page and the 30-second view. It mirrors
 * public/resume.pdf, which is Mrudula's own file: keep the two in sync by hand.
 * **Double asterisks** mark the number or technology each bullet leads with (bold on the page).
 */
export const resume = {
  name: "Mrudula Eluri",
  contact: {
    phone: "(480) 919-3086",
    email: "mrudulaeluri@gmail.com",
    linkedin: "https://www.linkedin.com/in/mrudulaeluri/",
    github: "https://github.com/mrudulaeluri",
    portfolio: "https://mrudulaeluri.github.io",
    location: "Tempe, AZ (Open to relocate)",
  },
  education: [
    { school: "Arizona State University", degree: "M.S. Computer Science", location: "Tempe, AZ", gpa: "4.0", dates: "Aug 2026 - Dec 2027" },
    { school: "Arizona State University", degree: "B.S. Computer Science", location: "Tempe, AZ", gpa: "4.0", dates: "Jan 2023 - May 2026" },
  ],
  coursework:
    "Data Structures and Algorithms, Operating Systems, Database Management, Distributed Database Systems, Data-Intensive Systems for Machine Learning, Artificial Intelligence",
  experience: [
    {
      title: "AI Engineer Intern",
      org: "Mach-AI (DealPilot)",
      location: "Remote",
      dates: "Aug 2026 - Present",
      bullets: [
        "Designed and shipped a production LLM feature end to end, from JSON contract to live integration, generating lead narratives and 1-10 hotness scores across **1.2M+ business records**",
        "Enforced structured output with Anthropic's JSON Schema-constrained API and a 5-class failure policy with retries and a kill switch, reaching **zero parsing failures** across 2,000+ replayed responses",
        "Moved generation off the request path and tuned PostgreSQL queries with composite indexes, cutting per-lead payload assembly from **480 ms to 70 ms** and keeping reveals under 200 ms p95",
        "Added a per-lead token spend cap and TTL cache invalidation on source-data changes, cutting unnecessary LLM calls by **60%**",
      ],
    },
    {
      title: "Software Engineer Intern",
      org: "Evolve HealthTech Solutions",
      location: "Tempe, AZ",
      dates: "Aug 2025 - May 2026",
      bullets: [
        "Built **JWT authentication** with httpOnly cookies and role-based access control across 4 role dashboards on a Node.js, Express, Prisma and PostgreSQL backend serving **40+ REST endpoints**",
        "Cut dashboard query times by **75%** with PostgreSQL indexes and JOIN rewrites, and gated releases on Jest and Cypress tests at 85% coverage that caught **12 access-control regressions**",
      ],
    },
  ],
  projects: [
    {
      title: "SeatSafe - Fault-Tolerant Distributed Ticket Booking",
      slug: "seatsafe",
      github: "https://github.com/quorum-crew/seatsafe",
      stack: "Go, gRPC, Raft (etcd), Pebble, Two-Phase Commit, AWS EC2, Terraform, Prometheus, Grafana",
      bullets: [
        "Built a sharded, Raft-replicated booking backend in **Go** with a replicated two-phase commit coordinator for cross-shard orders, sustaining **6,000 bookings per second at 7.7 ms p99** on 19 AWS instances across 3 zones",
        "Passed **500 of 500 chaos runs** (leader kills, pauses, partitions, zone crashes) with zero double bookings under a Porcupine linearizability check, with 398 ms median failover",
        "Traced 90% of booking latency to Raft disk-sync waits with per-stage profiling, then pipelined replication to cut p99 by **21%**",
      ],
    },
    {
      title: "Enterprise AI Copilot - Permission-Aware AI Assistant",
      slug: "enterprise-ai-copilot",
      stack: "Python, TypeScript, LangGraph, MCP, Anthropic API, Amazon Bedrock, pgvector, FastAPI, Next.js, Terraform",
      bullets: [
        "Built an AI assistant answering from Google Drive, Slack and PostgreSQL through **MCP** tools and a **LangGraph** agent, filtering by role at retrieval time for **0 leaks** across 400 adversarial questions",
        "Reached **92% accuracy** and 94% recall@5 on a 200-question golden set, and cut unsupported claims from 9.8% to 2.1% with an answer verifier, all gated in CI on every pull request",
        "Deployed one isolated AWS environment per customer with **Terraform**, switching between the Anthropic API and Amazon Bedrock with one config value at 1.6 s p95 time to first token",
      ],
    },
    {
      title: "ClinicalRAG - Cost-Aware Query Optimizer for Clinical RAG",
      slug: "clinicalrag",
      github: "https://github.com/clinrag-lab/ClinicalRAG-retrieval-planner",
      stack: "Python, DuckDB, FAISS, scikit-learn, PyTorch, Llama-3.1-8B, Slurm, NVIDIA A100",
      bullets: [
        "Built a cost-based retrieval planner routing clinical questions across SQL, vector and knowledge-graph sources, doubling answer accuracy over query-all RAG (**0.67 vs 0.32**) with **78% fewer tokens**",
        "Matched an LLM router's accuracy with an LLM-free classifier that plans **50x faster** (4 ms vs 219 ms), and held vector recall at 0.83 at scale where post-filtered search collapsed to 0.11",
        "Built the evaluation harness of **1,080 questions** with SQL-computed gold answers and 590+ unit tests in CI, running every experiment as Slurm jobs on NVIDIA A100 GPUs at ASU",
      ],
    },
    {
      title: "Scalable Commerce Engine - Microservices With Log Intelligence",
      slug: "scalable-commerce-engine",
      stack: "Java, Spring Boot, Kafka, PostgreSQL, Redis, OpenTelemetry, Kubernetes, Python, LightGBM",
      bullets: [
        "Built four **Spring Boot** services coordinating orders through a **Kafka** saga with a transactional outbox and idempotent consumers, with **0 lost or duplicated orders** across 150 chaos runs",
        "Raised peak throughput from 1,100 to **1,800 orders per second** by fixing an outbox bottleneck, and built a LightGBM log monitor that detects 94% of injected failures",
        "Traced every order across services with **OpenTelemetry** and Jaeger, cutting p99 from 610 ms to 240 ms at steady load",
      ],
    },
  ],
  skills: [
    { label: "Languages", items: "Python, Java, Go, TypeScript, JavaScript, SQL, C, C++" },
    { label: "AI and ML", items: "PyTorch, Hugging Face Transformers, LangGraph, MCP, RAG, pgvector, FAISS, scikit-learn, LightGBM, Amazon Bedrock" },
    { label: "Backend and Web", items: "FastAPI, Spring Boot, Django, Node.js, Express, gRPC, Kafka, Raft, React, Next.js, Prisma, REST APIs" },
    { label: "Data and Cloud", items: "PostgreSQL, Redis, DuckDB, AWS (EC2, ECS, RDS), Azure, Docker, Kubernetes, Terraform, GitHub Actions" },
    { label: "Testing", items: "pytest, JUnit, Jest, Cypress, k6, chaos testing, linearizability checking, CI eval gates" },
  ],
  leadership: [
    {
      title: "Graduate Teaching Assistant",
      org: "Arizona State University",
      location: "Tempe, AZ",
      dates: "Aug 2026 - Present",
      bullets: [
        "Mentor **100 graduate students** across 25 project teams on system design and technical reports; received the Outstanding Online Course Assistance Award as an undergraduate TA",
      ],
    },
    {
      title: "Academic Officer",
      org: "The AI Society at ASU",
      location: "Tempe, AZ",
      dates: "Aug 2026 - Present",
      bullets: ["Co-lead the Fall 2026 AI workshop series for **80+ students** after running hands-on PyTorch workshops for 70+ students"],
    },
  ],
};
