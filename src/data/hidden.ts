/**
 * Projects that exist in the project bank but are not rendered anywhere on the site.
 * This file is only imported by scripts/predeploy-check.ts and never by a component,
 * so nothing here reaches the browser bundle.
 */
export interface HiddenProject {
  name: string;
  lanes: string[];
  reason: string;
  needs: string;
}

export const hiddenProjects: HiddenProject[] = [
  {
    name: "Carryover: Adaptive Life-Skill Coaching AI",
    lanes: ["AI & LLM Systems", "Data Science & Analytics"],
    reason: "Stack has an unconfirmed bracketed field.",
    needs: "Confirm the LLM provider in the stack and the real numbers (sessions, tasks, first-prompt rate, prompt reduction).",
  },
  {
    name: "Freebie Radar: iMessage AI Opportunity Finder",
    lanes: ["AI & LLM Systems", "Full-Stack & Product"],
    reason: "Stack is an unconfirmed bracketed field.",
    needs: "Confirm the stack, number of sources, opportunities indexed and response time. A public repo exists at github.com/mrudulaeluri29/aureon.",
  },
  {
    name: "Student Agents",
    lanes: ["AI & LLM Systems", "Full-Stack & Product"],
    reason: "No hook or bullets yet.",
    needs: "A hook and three bullets, plus the confirmed stack.",
  },
  {
    name: "Linux Kernel Modules",
    lanes: ["Systems & Low-Level"],
    reason: "Date is TBD and the bullets are unverified.",
    needs: "A date and a description of what each module does. Two public repos exist: linux-kernel-ioctl-module and linux-zombie-process-killer.",
  },
  {
    name: "Pairs Trading Research: Cointegration Study",
    lanes: ["Quant & Finance", "Data Science & Analytics"],
    reason: "Bullet 2 has bracketed Sharpe and max drawdown placeholders.",
    needs: "The real out-of-sample Sharpe and max drawdown.",
  },
  {
    name: "FastBoot: MicroVM Startup Latency Profiler",
    lanes: ["Systems & Low-Level"],
    reason: "Excluded by request. Conditional project.",
    needs: "Nothing unless the project is built.",
  },
];
