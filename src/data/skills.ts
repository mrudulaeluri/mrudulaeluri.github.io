import type { LaneId } from "./lanes";

export interface Skill {
  /** Catalog name from tech.ts, or a method name when `slugs` is given. */
  name: string;
  /** Projects that use a method skill, when it does not appear as a stack string. */
  slugs?: string[];
}

export interface SkillGroup {
  id: string;
  title: string;
  /** Lane whose color the card takes. Omit for the accent color. */
  lane?: LaneId;
  icon: "code" | "sparkles" | "chart" | "server" | "layout" | "database" | "cloud" | "cpu" | "trend";
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    id: "languages",
    title: "Languages",
    icon: "code",
    skills: [
      { name: "Python" },
      { name: "TypeScript" },
      { name: "JavaScript" },
      { name: "Go" },
      { name: "Java" },
      { name: "C++" },
      { name: "C" },
      { name: "SQL" },
    ],
  },
  {
    id: "ai",
    title: "AI & LLM",
    lane: "ai",
    icon: "sparkles",
    skills: [
      { name: "LangGraph" },
      { name: "Model Context Protocol" },
      { name: "Anthropic API" },
      { name: "OpenAI API" },
      { name: "Hugging Face Transformers" },
      { name: "sentence-transformers" },
      { name: "FAISS" },
      { name: "pgvector" },
      { name: "Llama 3.1" },
      { name: "Cubbie Skills" },
    ],
  },
  {
    id: "ml",
    title: "ML & Data Science",
    lane: "datasci",
    icon: "chart",
    skills: [
      { name: "PyTorch" },
      { name: "scikit-learn" },
      { name: "NumPy" },
      { name: "pandas" },
      { name: "SciPy" },
      { name: "statsmodels" },
      { name: "LightGBM" },
      { name: "Prophet" },
      { name: "SHAP" },
      { name: "Matplotlib" },
      { name: "Streamlit" },
    ],
  },
  {
    id: "backend",
    title: "Backend & APIs",
    lane: "backend",
    icon: "server",
    skills: [
      { name: "FastAPI" },
      { name: "Flask" },
      { name: "Django" },
      { name: "Node.js" },
      { name: "Express" },
      { name: "Spring Boot" },
      { name: "GraphQL" },
      { name: "gRPC" },
      { name: "Protocol Buffers" },
      { name: "WebSockets" },
      { name: "JWT" },
      { name: "Prisma" },
      { name: "SQLAlchemy" },
      { name: "Stripe API" },
      { name: "Twilio Verify" },
      { name: "SendGrid" },
      { name: "Yjs" },
    ],
  },
  {
    id: "frontend",
    title: "Frontend & Mobile",
    lane: "fullstack",
    icon: "layout",
    skills: [{ name: "React" }, { name: "React Native" }, { name: "Expo" }, { name: "Jest" }, { name: "Cypress" }, { name: "Playwright" }],
  },
  {
    id: "data",
    title: "Data & Databases",
    lane: "dataeng",
    icon: "database",
    skills: [
      { name: "PostgreSQL" },
      { name: "Redis" },
      { name: "DynamoDB" },
      { name: "ClickHouse" },
      { name: "DuckDB" },
      { name: "Parquet" },
      { name: "Kafka" },
      { name: "Apache Airflow" },
    ],
  },
  {
    id: "cloud",
    title: "Cloud & DevOps",
    lane: "cloud",
    icon: "cloud",
    skills: [
      { name: "AWS" },
      { name: "Azure" },
      { name: "Docker" },
      { name: "Kubernetes" },
      { name: "Terraform" },
      { name: "GitHub Actions" },
      { name: "Prometheus" },
      { name: "Grafana" },
      { name: "OpenTelemetry" },
      { name: "Jaeger" },
      { name: "k6" },
      { name: "Git" },
      { name: "Render" },
    ],
  },
  {
    id: "systems",
    title: "Systems & Low-Level",
    lane: "systems",
    icon: "cpu",
    skills: [
      { name: "Linux kernel" },
      { name: "Kernel threads" },
      { name: "ioctl" },
      { name: "Raft" },
      { name: "CMake" },
      { name: "GoogleTest" },
      { name: "Google Benchmark" },
      { name: "perf" },
      { name: "Valgrind" },
      { name: "ThreadSanitizer" },
      { name: "gdb" },
      { name: "QEMU" },
      { name: "eBPF" },
      { name: "pybind11" },
    ],
  },
  {
    id: "quant",
    title: "Quant & Finance",
    lane: "quant",
    icon: "trend",
    skills: [
      { name: "Event-Driven Backtester" },
      { name: "Limit order books", slugs: ["lob-matching-engine"] },
      { name: "Options pricing", slugs: ["options-pricing-engine"] },
      { name: "Cointegration and pairs trading", slugs: ["pairs-trading-research"] },
      { name: "Market data and OHLCV", slugs: ["market-data-pipeline"] },
      { name: "VaR and backtesting", slugs: ["event-driven-backtester"] },
    ],
  },
];
