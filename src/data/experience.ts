export type RoleCategory = "engineering" | "teaching";

export interface Role {
  id: string;
  title: string;
  org: string;
  location: string;
  start: string;
  end: string;
  category: RoleCategory;
  /** Two to four bullets. Bracketed text marks a placeholder still to be written. */
  bullets: string[];
  /** Short metric callouts pulled from the bullets. */
  metrics?: { value: string; label: string }[];
  tech: string[];
}

export const experience: Role[] = [
  {
    id: "mach-ai",
    title: "AI Engineer Intern",
    org: "Mach-AI (DealPilot)",
    location: "Remote",
    start: "Aug 2026",
    end: "Present",
    category: "engineering",
    bullets: [
      "Designed and shipped a production LLM feature end-to-end, from JSON contract to live integration, generating AI-written lead narratives and 1-10 hotness scores across 1.2M+ business records",
      "Enforced schema-compliant LLM output with Anthropic's JSON Schema-constrained API over prompt-based formatting, reducing parsing failures to zero across 100% of model responses",
      "Built a 5-class failure-handling policy so generation failures never block the user-facing flow",
      "Implemented a token spend cap with per-lead budget enforcement and TTL-based cache invalidation on signal changes, reducing unnecessary LLM regeneration calls by 60%",
    ],
    metrics: [
      { value: "1.2M+", label: "business records" },
      { value: "0", label: "parsing failures" },
      { value: "60%", label: "fewer regeneration calls" },
    ],
    tech: ["Anthropic API", "JSON Schema", "LLM", "Caching"],
  },
  {
    id: "asu-gta",
    title: "Graduate Teaching Assistant",
    org: "Arizona State University",
    location: "Tempe, AZ",
    start: "Aug 2026",
    end: "Present",
    category: "teaching",
    bullets: [
      "Mentor 100 graduate students across 25 project teams, evaluating system design decisions and engineering reasoning in technical project reports",
      "Received the Outstanding Online Course Assistance Award",
    ],
    metrics: [
      { value: "100", label: "graduate students" },
      { value: "25", label: "project teams" },
    ],
    tech: ["System design", "Technical writing"],
  },
  {
    id: "edplus",
    title: "HR Automation Assistant",
    org: "EdPlus at Arizona State University",
    location: "Tempe, AZ",
    start: "May 2026",
    end: "Aug 2026",
    category: "engineering",
    bullets: [
      "Shipped LLM-powered document processing pipelines for high-volume HR workflows: PDF parsing, structured extraction, validation and standardized generation",
      "Cut manual processing effort by 65-70%",
    ],
    metrics: [{ value: "65-70%", label: "less manual processing" }],
    tech: ["LLM", "PDF parsing", "Python"],
  },
  {
    id: "evolve",
    title: "Software Engineer Intern",
    org: "Evolve HealthTech Solutions",
    location: "Tempe, AZ",
    start: "Aug 2025",
    end: "May 2026",
    category: "engineering",
    bullets: [
      "Engineered JWT authentication with httpOnly cookies and RBAC across 4 dashboards (Admin, Caregiver, Patient, Clinician), securing 500+ test users across web and mobile",
      "Integrated Twilio Verify and SendGrid for multi-channel OTP delivery; diagnosed a malformed environment config behind a critical auth failure, reducing the auth failure rate to zero",
      "Connected Azure Blob Storage for document uploads and Azure PostgreSQL via Prisma ORM, serving a React and TypeScript web client and a React Native and Expo mobile app from one backend",
    ],
    metrics: [
      { value: "4", label: "role dashboards" },
      { value: "500+", label: "test users" },
      { value: "0", label: "auth failures after the fix" },
    ],
    tech: ["Node.js", "Express", "Prisma", "PostgreSQL", "React", "React Native", "Azure", "Twilio Verify", "SendGrid"],
  },
  {
    id: "asu-uta",
    title: "Undergraduate Teaching Assistant",
    org: "ASU, CSE 205 and CSE 355",
    location: "Tempe, AZ",
    start: "Aug 2025",
    end: "May 2026",
    category: "teaching",
    bullets: [
      "Supported CSE 205 (Object-Oriented Programming and Data Structures) and CSE 355 (Introduction to Theoretical Computer Science)",
      "[Add a bullet: office hours, grading, labs or review sessions, with a number if you have one]",
    ],
    tech: ["Java", "Theory of computation"],
  },
  {
    id: "asu-lab-aide",
    title: "Undergraduate Lab Aide Team Lead",
    org: "Arizona State University",
    location: "Tempe, AZ",
    start: "Aug 2024",
    end: "Apr 2026",
    category: "teaching",
    bullets: [
      "Led and trained 7 assistants",
      "[Add a bullet: what the lab supported and what you changed as lead]",
    ],
    metrics: [{ value: "7", label: "assistants led and trained" }],
    tech: ["Leadership", "Training"],
  },
  {
    id: "nexus-info",
    title: "Software Developer Intern",
    org: "Nexus Info",
    location: "[Location]",
    start: "Aug 2024",
    end: "Dec 2024",
    category: "engineering",
    bullets: [
      "[Add a bullet: what you built and with which stack]",
      "[Add a bullet: the hard problem and the result]",
    ],
    tech: ["[Stack]"],
  },
  {
    id: "asu-ecee-it",
    title: "Deskside Support IT Technician",
    org: "ASU ECEE IT",
    location: "Tempe, AZ",
    start: "Jun 2023",
    end: "Aug 2025",
    category: "engineering",
    bullets: [
      "[Add a bullet: the systems and users you supported]",
      "[Add a bullet: a measurable improvement, for example ticket volume or turnaround]",
    ],
    tech: ["Windows", "Linux", "Networking"],
  },
];
