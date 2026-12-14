import type { Metadata } from "next";
import { site } from "@/data/site";
import { ResumeDocument } from "@/components/resume/ResumeDocument";

export const metadata: Metadata = {
  title: "Resume",
  description: `Resume of ${site.name}: MS Computer Science at ASU, AI Engineer Intern at Mach-AI.`,
  alternates: { canonical: "/resume" },
};

export default function ResumePage() {
  return <ResumeDocument />;
}
