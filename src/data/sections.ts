import type { LaneId } from "./lanes";

export interface SectionDef {
  id: string;
  num: string;
  title: string;
  /** Lane whose color the section rule and progress bar take. Omit for the accent. */
  lane?: LaneId;
}

/** Home page sections in order. Numbering, scrollspy and the progress bar all read from here. */
export const sections: SectionDef[] = [
  { id: "experience", num: "01", title: "Experience", lane: "backend" },
  { id: "skills", num: "02", title: "Skills", lane: "ai" },
  { id: "projects", num: "03", title: "Projects" },
  { id: "writing", num: "04", title: "Writing & Research", lane: "datasci" },
  { id: "beyond", num: "05", title: "Beyond Code", lane: "cloud" },
  { id: "contact", num: "06", title: "Contact", lane: "fullstack" },
];

export const sectionById = Object.fromEntries(sections.map((s) => [s.id, s])) as Record<string, SectionDef>;
