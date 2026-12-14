import type { LaneId } from "./lanes";

export interface SectionDef {
  id: string;
  title: string;
  /** Lane whose color the section rule and progress bar take. Omit for the accent. */
  lane?: LaneId;
}

/** Home page sections in order. Scrollspy and the progress bar read from here. */
export const sections: SectionDef[] = [
  { id: "experience", title: "Experience", lane: "backend" },
  { id: "skills", title: "Skills", lane: "ai" },
  { id: "projects", title: "Projects" },
  { id: "beyond", title: "Beyond the Code", lane: "cloud" },
  { id: "contact", title: "Contact", lane: "fullstack" },
];

export const sectionById = Object.fromEntries(sections.map((s) => [s.id, s])) as Record<string, SectionDef>;
