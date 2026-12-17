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
  /** The name the resume is saved under when it is downloaded. */
  resumeFile: "MrudulaEluri_Resume.pdf",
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
    { id: "beyond", label: "Beyond", href: "/#beyond" },
    { id: "contact", label: "Contact", href: "/#contact" },
  ],
  /** Cards in Beyond the Code, shown in this order. A card with a link opens it in a new tab. */
  beyondCode: [
    { title: "DevHacks 2026", detail: "2nd place", link: "https://lnkd.in/p/g8bE8ivb" },
    { title: "North American AI Challenge 2026", detail: "Selected team", link: "https://lnkd.in/p/g6Pz68ub" },
    { title: "HackPrinceton Fall 2026", detail: "Hacker", link: "https://lnkd.in/p/g9MPC9Ks" },
    { title: "ASU AI Society", detail: "Academic Team officer", link: "https://www.ais-asu.com/" },
    { title: "AI Engineer World's Fair 2026", detail: "Volunteer", link: "https://lnkd.in/p/g8bE8ivb" },
    { title: "Dean's List", detail: "Every semester" },
  ] as { title: string; detail: string; link?: string }[],
  /** Closing line in the footer. */
  quote: {
    text: "Make it work, make it right, make it fast.",
    author: "Kent Beck",
  },
  contact: {
    line: "Let's build something worth shipping.",
    sub: "I'm looking for full-time and internship roles in AI and backend engineering. If you have one, or a problem you think I'd enjoy, write to me.",
    status: "open to full-time and internship roles",
    /** Terminal line at the foot of the contact window. */
    locate: "Tempe, AZ · open to relocate",
    /** Arizona does not observe daylight saving, so this offset holds all year. */
    timeZone: "America/Phoenix",
    timeZoneLabel: "MST",
  },
};

export type Site = typeof site;
