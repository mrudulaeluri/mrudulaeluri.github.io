/**
 * Review notes for the predeploy check. Keyed by project slug.
 * Only scripts/predeploy-check.ts imports this file, so nothing here ships to the browser.
 */
export const unconfirmed: Record<string, string> = {
  carryover: "Numbers are from the project bank and still need the real values (sessions, tasks, first-prompt rate, prompt reduction). The LLM provider in the stack is a placeholder.",
  "freebie-radar": "Stack was filled in from the aureon repo. The source count, opportunities indexed and response time still need confirming.",
  "student-agents": "Hook, bullets and stack are placeholders written from the live site. Send the README or describe your part of the build.",
  "linux-kernel-modules": "Rewritten from the two public repos. The load and unload cycle count is a [METRIC] placeholder and the date comes from the repo push date (Feb 2026).",
  patientconnect360: "Confirm the endpoint and test counts, and whether signed URLs were used for uploads.",
  "autodiff-engine": "Marked completed with 20/20 autograder tests on your instruction; the project bank said 10.",
  "pairs-trading-research": "Bullet 2 and the Sharpe metric have [X] placeholders.",
  "clinical-rag-planner": "Numbers are targets until the course project finishes.",
  "rag-systems-survey": "Moved here from the old Writing section. The case study was written from the one-line summary only: confirm the hook, bullets, diagram and decisions match the actual survey, and add real findings when it is done.",
};
