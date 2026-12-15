/**
 * Catalog of every technology that appears in a project stack or on the resume.
 * Stack strings in projects.ts resolve to an entry here through `aliases`.
 * `icon` is a simple-icons export name; the subset the site uses is generated
 * into src/data/generated/icons.ts by scripts/gen-icons.mjs.
 */
export type TechCategory = "Languages" | "Frameworks" | "Data" | "Infrastructure";

export interface Tech {
  name: string;
  category: TechCategory;
  icon?: string;
  /** Stack strings that map to this entry (case-insensitive). The name always matches. */
  aliases?: string[];
  /** Appears on the resume but not in any project stack. */
  resumeOnly?: boolean;
}

export const tech: Tech[] = [
  // Languages
  { name: "Python", category: "Languages", icon: "siPython" },
  { name: "TypeScript", category: "Languages", icon: "siTypescript" },
  { name: "JavaScript", category: "Languages", icon: "siJavascript", resumeOnly: true },
  { name: "Go", category: "Languages", icon: "siGo" },
  { name: "Java", category: "Languages", icon: "siOpenjdk" },
  { name: "C++", category: "Languages", icon: "siCplusplus" },
  { name: "C", category: "Languages", icon: "siC" },
  { name: "SQL", category: "Languages", aliases: ["SQL", "pg_stat_statements", "TPC-H"] },

  // AI and LLM
  { name: "LangGraph", category: "Frameworks", icon: "siLanggraph" },
  { name: "Model Context Protocol", category: "Frameworks", icon: "siModelcontextprotocol", aliases: ["Model Context Protocol (MCP)", "MCP"] },
  { name: "Anthropic API", category: "Frameworks", icon: "siAnthropic", aliases: ["OpenAI and Anthropic APIs"] },
  { name: "OpenAI API", category: "Frameworks", icon: "siOpenai", aliases: ["OpenAI and Anthropic APIs"] },
  { name: "Hugging Face Transformers", category: "Frameworks", icon: "siHuggingface", aliases: ["HuggingFace"] },
  { name: "sentence-transformers", category: "Frameworks" },
  { name: "FAISS", category: "Data", icon: "siMeta" },
  { name: "pgvector", category: "Data" },
  { name: "Llama", category: "Frameworks", icon: "siMeta", aliases: ["Llama 3.1", "Llama-3.1-8B-Instruct"] },
  // Topics covered by the RAG systems survey
  { name: "RAG", category: "Frameworks" },
  { name: "LLM serving", category: "Frameworks" },
  { name: "Vector Search", category: "Data" },
  { name: "Indexing", category: "Data" },
  { name: "Caching", category: "Infrastructure" },
  { name: "Cubbie Skills", category: "Frameworks", aliases: ["Cubbie Skill platform"] },
  { name: "iMessage", category: "Frameworks", icon: "siImessage" },

  // ML and data science
  { name: "PyTorch", category: "Frameworks", icon: "siPytorch" },
  { name: "scikit-learn", category: "Frameworks", icon: "siScikitlearn" },
  { name: "NumPy", category: "Frameworks", icon: "siNumpy" },
  { name: "pandas", category: "Frameworks", icon: "siPandas" },
  { name: "SciPy", category: "Frameworks", icon: "siScipy" },
  { name: "statsmodels", category: "Frameworks" },
  { name: "LightGBM", category: "Frameworks" },
  { name: "Prophet", category: "Frameworks" },
  { name: "SHAP", category: "Frameworks" },
  { name: "Matplotlib", category: "Frameworks", icon: "siMatplotlib" },
  { name: "Streamlit", category: "Frameworks", icon: "siStreamlit" },
  { name: "NVIDIA A100", category: "Infrastructure", icon: "siNvidia" },
  { name: "MIMIC-IV", category: "Data" },

  // Backend and APIs
  { name: "FastAPI", category: "Frameworks", icon: "siFastapi" },
  { name: "Flask", category: "Frameworks", icon: "siFlask" },
  { name: "Django", category: "Frameworks", icon: "siDjango", resumeOnly: true },
  { name: "Node.js", category: "Frameworks", icon: "siNodedotjs" },
  { name: "Express", category: "Frameworks", icon: "siExpress" },
  { name: "Spring Boot", category: "Frameworks", icon: "siSpringboot" },
  { name: "GraphQL", category: "Frameworks", icon: "siGraphql" },
  { name: "gRPC", category: "Frameworks" },
  { name: "Protocol Buffers", category: "Frameworks" },
  { name: "WebSockets", category: "Frameworks" },
  { name: "Yjs", category: "Frameworks" },
  { name: "JWT", category: "Frameworks", icon: "siJsonwebtokens" },
  { name: "Stripe API", category: "Frameworks", icon: "siStripe" },
  { name: "Twilio Verify", category: "Frameworks" },
  { name: "SendGrid", category: "Frameworks" },
  { name: "Prisma", category: "Frameworks", icon: "siPrisma" },
  { name: "SQLAlchemy", category: "Frameworks", icon: "siSqlalchemy" },
  { name: "Two-Phase Commit", category: "Frameworks" },
  { name: "Email OTP sign-in", category: "Frameworks" },

  // Frontend and mobile
  { name: "React", category: "Frameworks", icon: "siReact" },
  { name: "React Native", category: "Frameworks", icon: "siReact" },
  { name: "Expo", category: "Frameworks", icon: "siExpo" },
  { name: "Jest", category: "Frameworks", icon: "siJest" },
  { name: "Cypress", category: "Frameworks", icon: "siCypress" },
  { name: "Playwright", category: "Frameworks" },

  // Testing and build
  { name: "pytest", category: "Frameworks", icon: "siPytest" },
  { name: "JUnit", category: "Frameworks", icon: "siJunit5" },
  { name: "GoogleTest", category: "Frameworks", icon: "siGoogle" },
  { name: "Google Benchmark", category: "Frameworks", icon: "siGoogle" },
  { name: "CMake", category: "Infrastructure", icon: "siCmake" },
  { name: "Make", category: "Infrastructure" },
  { name: "pybind11", category: "Frameworks" },

  // Data and databases
  { name: "PostgreSQL", category: "Data", icon: "siPostgresql", aliases: ["RDS"] },
  { name: "Redis", category: "Data", icon: "siRedis" },
  { name: "DynamoDB", category: "Data" },
  { name: "ClickHouse", category: "Data", icon: "siClickhouse" },
  { name: "DuckDB", category: "Data", icon: "siDuckdb" },
  { name: "Parquet", category: "Data" },
  { name: "Kafka", category: "Data", icon: "siApachekafka" },
  { name: "Apache Airflow", category: "Data", icon: "siApacheairflow" },
  { name: "Pebble", category: "Data" },
  { name: "SunDevilCentral calendar feed", category: "Data" },
  { name: "ASU college pages", category: "Data" },
  { name: "Email and Canvas", category: "Data" },

  // Cloud and DevOps
  {
    name: "AWS",
    category: "Infrastructure",
    aliases: ["AWS EC2", "AWS ECS Fargate", "ECS Fargate", "AWS Lambda", "AWS S3", "AWS SNS and SQS", "RDS"],
  },
  // Individual AWS services, so a skill can be found by its own name. Listed after AWS, which
  // stays the first match for the shared stack strings.
  { name: "AWS Lambda", category: "Infrastructure" },
  { name: "Amazon S3", category: "Infrastructure", aliases: ["AWS S3"] },
  { name: "Amazon EC2", category: "Infrastructure", aliases: ["AWS EC2"] },
  { name: "Amazon ECS", category: "Infrastructure", aliases: ["AWS ECS Fargate", "ECS Fargate"] },
  { name: "Amazon SQS", category: "Infrastructure", aliases: ["AWS SNS and SQS"] },
  { name: "Azure", category: "Infrastructure" },
  { name: "Docker", category: "Infrastructure", icon: "siDocker", aliases: ["Docker Compose"] },
  { name: "Kubernetes", category: "Infrastructure", icon: "siKubernetes" },
  { name: "Terraform", category: "Infrastructure", icon: "siTerraform" },
  { name: "GitHub Actions", category: "Infrastructure", icon: "siGithubactions" },
  { name: "CI/CD", category: "Infrastructure", aliases: ["GitHub Actions"] },
  { name: "Prometheus", category: "Infrastructure", icon: "siPrometheus" },
  { name: "Grafana", category: "Infrastructure", icon: "siGrafana" },
  { name: "OpenTelemetry", category: "Infrastructure", icon: "siOpentelemetry" },
  { name: "Jaeger", category: "Infrastructure", icon: "siJaeger" },
  { name: "k6", category: "Infrastructure", icon: "siK6" },
  { name: "Git", category: "Infrastructure", icon: "siGit", resumeOnly: true },
  { name: "Render", category: "Infrastructure", icon: "siRender" },

  // Systems and low-level
  { name: "Linux Kernel", category: "Infrastructure", icon: "siLinux", aliases: ["Linux", "Linux KVM API"] },
  { name: "ioctl", category: "Frameworks", aliases: ["ioctl", "Character devices"] },
  { name: "BIO block layer", category: "Frameworks" },
  { name: "Kernel Threads", category: "Frameworks", aliases: ["pthreads", "Semaphores and mutexes"] },
  { name: "QEMU", category: "Infrastructure", icon: "siQemu" },
  { name: "perf", category: "Infrastructure" },
  { name: "Valgrind", category: "Infrastructure" },
  { name: "ThreadSanitizer", category: "Infrastructure" },
  { name: "gdb", category: "Infrastructure" },
  { name: "eBPF", category: "Infrastructure" },
  { name: "userfaultfd and mmap", category: "Frameworks", aliases: ["userfaultfd", "mmap"] },
  { name: "Raft", category: "Frameworks", icon: "siEtcd", aliases: ["Raft (etcd)"] },

  // Quant
  { name: "Event-Driven Backtester", category: "Frameworks" },

  // Placeholders that still need confirming
  { name: "[LLM provider]", category: "Frameworks" },
  { name: "[confirm from repo: backend]", category: "Frameworks" },
  { name: "[confirm from repo: frontend]", category: "Frameworks" },
];

const index = new Map<string, Tech[]>();
for (const t of tech) {
  for (const key of [t.name, ...(t.aliases ?? [])]) {
    const k = key.toLowerCase();
    const list = index.get(k) ?? [];
    if (!list.includes(t)) list.push(t);
    index.set(k, list);
  }
}

/** All catalog entries a stack string maps to (usually one). */
export function resolveTech(stackItem: string): Tech[] {
  return index.get(stackItem.toLowerCase()) ?? [];
}

export const techByName = Object.fromEntries(tech.map((t) => [t.name, t])) as Record<string, Tech>;
