/**
 * Lists what still needs attention before a deploy. Never fails the build.
 *
 *   npm run predeploy-check
 */
import { projects } from "../src/data/projects";
import { hiddenProjects } from "../src/data/hidden";
import { lanes, laneById } from "../src/data/lanes";
import { site } from "../src/data/site";
import { experience } from "../src/data/experience";

const line = (s = "") => console.log(s);
const laneNames = (ids: string[]) => ids.map((id) => laneById[id as keyof typeof laneById]?.short ?? id).join(", ");

line("predeploy check");
line("=".repeat(60));

// 1. In progress.
const inProgress = projects.filter((p) => p.status === "in-progress");
line(`\nIn progress (${inProgress.length})`);
for (const p of inProgress) line(`  - ${p.name}  [${laneNames(p.lanes)}]${p.flagshipOf ? "  flagship" : ""}`);

// 2. Hidden.
line(`\nHidden (${hiddenProjects.length})`);
for (const h of hiddenProjects) {
  line(`  - ${h.name}  [${h.lanes.join(", ")}]`);
  line(`      why:   ${h.reason}`);
  line(`      needs: ${h.needs}`);
}

// 3. Missing links.
const missing = projects.filter((p) => p.status === "shipped" && !p.noPublicCode && !p.repo && !p.live);
line(`\nShipped without a public link (${missing.length})`);
for (const p of missing) line(`  - ${p.name}: add a repo or live URL in src/data/projects.ts`);
const writeupOnly = projects.filter((p) => p.noPublicCode);
line(`\nWrite-up only by design (${writeupOnly.length})`);
for (const p of writeupOnly) line(`  - ${p.name}`);

// 4. Content checks.
const problems: string[] = [];
const scan = (label: string, text: string) => {
  if (/2014/.test(text)) problems.push(`${label}: contains an em dash`);
  if (/\[[^\]]*\]/.test(text) && !/^\[\d/.test(text)) problems.push(`${label}: contains a bracketed placeholder`);
};
for (const p of projects) {
  scan(`${p.name} hook`, p.hook);
  scan(`${p.name} challenge`, p.challenge);
  p.bullets.forEach((b, i) => scan(`${p.name} bullet ${i + 1}`, b));
  if (p.tradeoff) scan(`${p.name} tradeoff`, p.tradeoff);
  p.decisions.forEach((d) => scan(`${p.name} decision "${d.title}"`, d.detail));
  p.architecture.nodes.forEach((n) => scan(`${p.name} node "${n.label}"`, n.why));
  p.metrics.forEach((m) => scan(`${p.name} metric "${m.value}"`, m.label));
  if (p.featured && p.status !== "shipped") problems.push(`${p.name}: featured but not shipped`);
  for (const l of p.lanes) if (!laneById[l]) problems.push(`${p.name}: unknown lane ${l}`);
  if (p.flagshipOf && laneById[p.flagshipOf].flagship !== p.slug) problems.push(`${p.name}: flagshipOf does not match lanes.ts`);
}
for (const l of lanes) {
  if (!projects.some((p) => p.lanes.includes(l.id))) problems.push(`Lane ${l.name} has no visible projects`);
  if (!projects.some((p) => p.slug === l.flagship)) problems.push(`Lane ${l.name}: flagship "${l.flagship}" is not a visible project`);
}
scan("site positioning", site.positioning);
scan("site subtitle", site.subtitle);
scan("contact line", site.contact.line);
experience.forEach((r) => r.summary && scan(`experience ${r.title}`, r.summary));
const seen = new Set<string>();
for (const p of projects) {
  if (seen.has(p.slug)) problems.push(`duplicate slug ${p.slug}`);
  seen.add(p.slug);
}

line(`\nContent checks (${problems.length} issue${problems.length === 1 ? "" : "s"})`);
for (const p of problems) line(`  ! ${p}`);
if (problems.length === 0) line("  ok");

line(`\nFeatured on the default view: ${projects.filter((p) => p.featured && p.status === "shipped").map((p) => p.name).join(", ")}`);
line(`Site URL: ${site.url}${process.env.NEXT_PUBLIC_SITE_URL ? "" : "  (default; set NEXT_PUBLIC_SITE_URL before deploying)"}`);
line("");
