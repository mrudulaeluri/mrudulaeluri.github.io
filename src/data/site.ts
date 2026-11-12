export const site = {
  name: "Mrudula Eluri",
  firstName: "Mrudula",
  /** Update this to the final domain before sharing links. Used for metadata, the sitemap and OpenGraph URLs. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://mrudulaeluri.vercel.app",
  positioning: "I build AI systems and the backends that keep them running.",
  subtitle: "MS Computer Science at ASU (accelerated 4+1, BS May 2026, 4.0 GPA).",
  location: "Tempe, AZ. Open to relocate.",
  email: "mrudulaeluri@gmail.com",
  phone: "(480) 919-3086",
  github: "https://github.com/mrudulaeluri29",
  githubHandle: "mrudulaeluri29",
  linkedin: "https://www.linkedin.com/in/mrudula-eluri-3a8500250",
  resume: "/resume.pdf",
  photo: { src: "/photo-1x.webp", srcSet: "/photo-1x.webp 1x, /photo-2x.webp 2x", alt: "Mrudula Eluri" },
  /** Head-and-shoulders cutout for the hero arch panel. 4:5, transparent background. */
  portrait: {
    src: "/portrait-1x.webp",
    srcSet: "/portrait-1x.webp 1x, /portrait-2x.webp 2x",
    width: 560,
    height: 700,
    alt: "Mrudula Eluri",
  },
  description:
    "Mrudula Eluri builds AI systems and the backends that keep them running. MS Computer Science at ASU, 4.0 GPA, AI Engineer Intern at Mach-AI.",
  /** Primary navigation. Hash links scroll on the home page. */
  nav: [
    { id: "experience", label: "Experience", href: "/#experience" },
    { id: "skills", label: "Skills", href: "/#skills" },
    { id: "projects", label: "Projects", href: "/#projects" },
    { id: "writing", label: "Writing", href: "/#writing" },
    { id: "contact", label: "Contact", href: "/#contact" },
  ],
  /** Stats for the 30-second view, in order. */
  signals: [
    { value: "4.0", label: "GPA" },
    { value: "2nd Place", label: "DevHacks 2026" },
    { value: "Selected team", label: "North American AI Challenge 2026" },
    { value: "Outstanding Online Course Assistance Award", label: "Dec 2025" },
    { value: "AI Engineer Intern", label: "Mach-AI" },
  ],
  /** Slugs shown in the 30-second recruiter view. */
  recruiterTopProjects: ["seatsafe", "scalable-commerce-engine", "patientconnect360"],
  recruiterStack: [
    "Python",
    "TypeScript",
    "Go",
    "Java",
    "C++",
    "PyTorch",
    "LangGraph",
    "FastAPI",
    "Node.js",
    "React",
    "PostgreSQL",
    "Redis",
    "Kafka",
    "Docker",
    "AWS",
    "GitHub Actions",
  ],
  writing: [
    {
      title: "Systems for Retrieval-Augmented Generation: A Survey",
      venue: "CSE 598, Arizona State University",
      status: "In progress",
      summary:
        "A survey of the systems side of RAG: how retrieval, indexing, caching and serving decisions shape latency, cost and answer quality in production pipelines.",
    },
  ],
  beyondCode: [
    { title: "DevHacks 2026", detail: "2nd place" },
    { title: "HackPrinceton Fall 2026", detail: "Hacker" },
    { title: "WICS hackathon", detail: "Hacker" },
    { title: "ASU AI Society", detail: "Academic Team officer" },
    { title: "AI Engineer World's Fair 2026", detail: "Volunteer" },
  ],
  earlierWork: {
    title: "Autonomous LEGO EV3 robot",
    detail: "A MATLAB control system for a LEGO EV3 car with autonomous and manual modes.",
    link: "https://github.com/mrudulaeluri29/Autonomous-Lego-Car-Project",
  },
  contact: {
    line: "If you are building something that has to keep working at 2 a.m., I would love to hear about it.",
  },
};

export type Site = typeof site;
