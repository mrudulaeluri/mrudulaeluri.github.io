export interface Role {
  id: string;
  title: string;
  org: string;
  start: string;
  end: string;
  summary?: string;
  /** Collapsed behind "show more" by default. */
  collapsed?: boolean;
}

export const experience: Role[] = [
  {
    id: "mach-ai",
    title: "AI Engineer Intern",
    org: "Mach-AI",
    start: "Aug 2026",
    end: "present",
    summary:
      "Built Lead Story for DealPilot, a lead-finding platform for loan brokers: LLM-generated lead narratives plus a 1 to 10 hotness score.",
  },
  {
    id: "asu-gta",
    title: "Graduate Teaching Assistant",
    org: "Arizona State University",
    start: "Fall 2026",
    end: "present",
    summary: "Mentor graduate project teams and review the system design decisions in their technical reports.",
  },
  {
    id: "evolve",
    title: "Full Stack Developer Intern",
    org: "Evolve HealthTech Solutions",
    start: "Aug 2025",
    end: "May 2026",
    summary:
      "Owned auth and backend security for a healthcare platform: JWT in httpOnly cookies, role-based access across four dashboards, OTP delivery through Twilio Verify and SendGrid, and document uploads on Azure.",
  },
  {
    id: "asu-uta",
    title: "Undergraduate Teaching Assistant",
    org: "ASU, CSE 205 and CSE 355",
    start: "Aug 2025",
    end: "May 2026",
    summary: "Object-oriented programming and theory of computation.",
  },
  {
    id: "asu-lab-aide",
    title: "Undergraduate Lab Aide Team Lead",
    org: "Arizona State University",
    start: "Aug 2024",
    end: "Apr 2026",
    summary: "Led and trained 7 assistants.",
    collapsed: true,
  },
  {
    id: "nexus-info",
    title: "Software Developer Intern",
    org: "Nexus Info",
    start: "Aug 2024",
    end: "Dec 2024",
    collapsed: true,
  },
  {
    id: "asu-ecee-it",
    title: "Deskside Support IT Technician",
    org: "ASU ECEE IT",
    start: "Jun 2023",
    end: "Aug 2025",
    collapsed: true,
  },
];
