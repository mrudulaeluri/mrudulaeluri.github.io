/** Content of resume.pdf, used by the /resume page. Keep in sync with public/resume.pdf. */
export const resume = {
  name: "Mrudula Eluri",
  contact: {
    phone: "(480) 919-3086",
    email: "mrudulaeluri@gmail.com",
    linkedin: "https://www.linkedin.com/in/mrudula-eluri-3a8500250",
    github: "https://github.com/mrudulaeluri29",
    location: "Tempe, AZ (Open to relocate)",
  },
  education: [
    { school: "Arizona State University", degree: "M.S. Computer Science", location: "Tempe, AZ", gpa: "4.0", dates: "Aug 2026 - May 2027" },
    { school: "Arizona State University", degree: "B.S. Computer Science", location: "Tempe, AZ", gpa: "4.0", dates: "Jan 2023 - May 2026" },
  ],
  coursework: "DSA, Artificial Intelligence, Distributed Software Development, Database Management, Data Intensive Systems ML",
  experience: [
    {
      title: "AI Engineer Intern",
      org: "Mach-AI (DealPilot)",
      location: "Remote",
      dates: "Aug 2026 - Present",
      bullets: [
        "Designed and shipped a production LLM feature end-to-end, from JSON contract to live integration, generating AI-written lead narratives and 1-10 hotness scores across 1.2M+ business records",
        "Enforced schema-compliant LLM output with Anthropic's JSON Schema-constrained API over prompt-based formatting, reducing parsing failures to zero across 100% of model responses",
        "Built a 5-class failure-handling policy so generation failures never block the user-facing flow",
        "Implemented a token spend cap with per-lead budget enforcement and TTL-based cache invalidation on signal changes, reducing unnecessary LLM regeneration calls by 60%",
      ],
    },
    {
      title: "Software Engineer Intern",
      org: "Evolve HealthTech Solutions",
      location: "Tempe, AZ",
      dates: "Aug 2025 - May 2026",
      bullets: [
        "Engineered JWT authentication with httpOnly cookies and RBAC across 4 dashboards (Admin, Caregiver, Patient, Clinician), securing 500+ test users across web and mobile",
        "Integrated Twilio Verify and SendGrid for multi-channel OTP delivery; diagnosed a malformed environment config behind a critical auth failure, reducing the auth failure rate to zero",
        "Connected Azure Blob Storage for document uploads and Azure PostgreSQL via Prisma ORM, serving a React and TypeScript web client and a React Native and Expo mobile app from one backend",
      ],
    },
    {
      title: "HR Automation Assistant",
      org: "EdPlus at Arizona State University",
      location: "Tempe, AZ",
      dates: "May 2026 - Aug 2026",
      bullets: [
        "Shipped LLM-powered document processing pipelines (PDF parsing, structured extraction, validation, standardized generation) for high-volume HR workflows, cutting manual processing effort by 65-70%",
      ],
    },
  ],
  projects: [
    {
      title: "VeraScore - LLM Hallucination Detection and Verification Engine",
      slug: "verascore",
      dates: "Sep 2026",
      stack: "Python, PyTorch, Hugging Face Transformers, FastAPI, sentence-transformers, FAISS, Docker",
      bullets: [
        "Built a multi-signal hallucination detection pipeline scoring LLM faithfulness with semantic entailment classification, self-consistency sampling, and contradiction detection against source context",
        "Curated and labeled a 200-example benchmark of grounded vs. hallucinated responses, achieving 89% detection precision and 84% recall on held-out test cases",
      ],
    },
    {
      title: "AgentForge - Self-Improving Multi-Agent System with Evaluation Harness",
      slug: "agentforge",
      dates: "Feb 2026",
      stack: "Python, LangGraph, Model Context Protocol (MCP), OpenAI and Anthropic APIs, PostgreSQL, Streamlit",
      bullets: [
        "Architected a three-agent system (planner, executor, critic) as a LangGraph stateful graph where failed outputs route back through a critic-driven revision loop without human intervention",
        "Built an automated evaluation harness across a 50-task benchmark tracking success rate, revision loops, token cost, and latency, improving task success from 62% to 87% through critic refinement",
      ],
    },
    {
      title: "Cost-Aware Retrieval Planning for Clinical RAG - CSE 598, ASU",
      slug: "clinical-rag-planner",
      dates: "Fall 2026",
      stack: "Python, PyTorch, Llama-3.1-8B, MIMIC-IV, Knowledge Graphs",
      bullets: [
        "Designed a cost-aware query planner routing clinical questions across relational, vector (bge-base-en-v1.5 over MIMIC-IV), and knowledge-graph sources, targeting 40% fewer sources at near-baseline accuracy",
        "Trained a logistic-regression source-selection classifier over question embeddings with zero LLM calls in the planning loop, reducing token consumption by 35% versus a query-all baseline",
      ],
    },
    {
      title: "SkillLedger - Multi-Role Career Verification Platform",
      slug: "skillledger",
      dates: "May 2025",
      stack: "Python, Flask, PostgreSQL, SQLAlchemy, JWT, Docker Compose",
      bullets: [
        "Built a multi-role career verification platform with JWT authentication, SHA-256 hash-chained audit logs, and role-based access control",
        "Migrating the platform to a FastAPI backend with a React frontend and AWS deployment, containerized with Docker Compose and CI",
      ],
    },
    {
      title: "MemberHub - Full-Stack Membership Portal",
      slug: "membership-portal",
      dates: "Sep 2026",
      stack: "React, TypeScript, Node.js, Express, PostgreSQL, Stripe API, JWT, Docker",
      bullets: [
        "Built a multi-tier membership platform with Stripe subscriptions, JWT authentication, and role-based content gating across 3 tiers, handling 1,000+ concurrent users in load testing",
        "Implemented Stripe webhook processing with idempotent event handling and under 200ms acknowledgment latency, with zero missed subscription state transitions",
      ],
    },
  ],
  skills: [
    { label: "Languages", items: "Python, Java, C++, TypeScript, JavaScript, SQL" },
    { label: "AI and ML", items: "PyTorch, Hugging Face Transformers, LangGraph, sentence-transformers, FAISS, Anthropic and OpenAI APIs, MCP" },
    { label: "Backend and Web", items: "Django, FastAPI, Flask, Node.js, Express, React, React Native, Prisma" },
    { label: "Data, Cloud, and Tools", items: "PostgreSQL, Redis, AWS, Azure Blob Storage, Docker, GitHub Actions, CI pipelines, Git" },
  ],
  leadership: [
    {
      title: "Academic Officer",
      org: "The AI Society at ASU",
      location: "Tempe, AZ",
      dates: "Aug 2026 - Present",
      bullets: ["Co-lead the Fall 2026 AI workshop series for 80+ students after running PyTorch workshops for 70+ students"],
    },
    {
      title: "Graduate Teaching Assistant",
      org: "Arizona State University",
      location: "Tempe, AZ",
      dates: "Aug 2026 - Present",
      bullets: [
        "Mentor 100 graduate students across 25 project teams, evaluating system design decisions and engineering reasoning in technical project reports and received the Outstanding Online Course Assistance Award",
      ],
    },
  ],
};
