/**
 * Review notes for the predeploy check. Keyed by project slug.
 * Only scripts/predeploy-check.ts imports this file, so nothing here ships to the browser.
 */
export const unconfirmed: Record<string, string> = {
  carryover: "Numbers are from the project bank and still need the real values (sessions, tasks, first-prompt rate, prompt reduction). The LLM provider in the stack is a placeholder.",
  "freebie-radar": "Stack was filled in from the aureon repo. The source count, opportunities indexed and response time still need confirming. Student Agents (the web app from the same hackathon) was merged in as a link only; describe it if it should be part of the write-up.",
  skillledger: "Merged from the SkillLedger and SkillLedger v2 entries (Dec 2026). Confirm the combined bullets, stack and diagram, and whether Flask still belongs in the stack.",
  "linux-kernel-modules": "Rewritten from the two public repos. The load and unload cycle count is a [METRIC] placeholder and the date comes from the repo push date (Feb 2026).",
  patientconnect360: "Confirm the endpoint and test counts, and whether signed URLs were used for uploads.",
  "enterprise-ai-copilot": "Placeholder entry (Dec 2026). Needs a real hook, stack, bullets, diagram, decisions and target numbers. It is planned but shown in Top projects on your instruction.",
  "transformer-training-at-scale": "Placeholder entry (Dec 2026). Needs a real hook, stack, bullets, diagram, decisions and target numbers.",
  "rap-sheet": "Placeholder entry (Dec 2026), marked shipped on your instruction. Needs a real hook, date, stack, bullets, diagram, numbers and a repo or live link. The year 2026 is a guess.",
  "lob-matching-engine": "Planned, but shown in Top projects on your instruction (Dec 2026).",
  "clinical-rag-planner": "Marked done (Dec 2026). The numbers were written as targets: replace them with the final results.",
  "rag-systems-survey": "Moved here from the old Writing section. The case study was written from the one-line summary only: confirm the hook, bullets, diagram and decisions match the actual survey, and add real findings when it is done.",
};
