import type { LaneId } from "./lanes";

export interface SectionDef {
  id: string;
  title: string;
  /**
   * Color the section rule and progress bar take: a lane's, or "ember", an orange kept
   * for Beyond the Code so no project lane shares it. Omit for the accent.
   */
  lane?: LaneId | "ember";
}

/** Home page sections in order. Scrollspy and the progress bar read from here. */
export const sections: SectionDef[] = [
  { id: "experience", title: "Experience", lane: "ml" },
  { id: "skills", title: "Skills", lane: "ai" },
  { id: "projects", title: "Projects" },
  { id: "beyond", title: "Beyond the Code", lane: "ember" },
  { id: "contact", title: "Contact", lane: "fullstack" },
];

export const sectionById = Object.fromEntries(sections.map((s) => [s.id, s])) as Record<string, SectionDef>;
