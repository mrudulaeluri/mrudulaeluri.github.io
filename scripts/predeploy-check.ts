/**
 * Lists what still needs attention before a deploy. Never fails the build.
 *
 *   npm run predeploy-check
 */
import { projects } from "../src/data/projects";
import { unconfirmed } from "../src/data/review";
import { lanes, laneById } from "../src/data/lanes";
import { site } from "../src/data/site";
import { experience } from "../src/data/experience";
import { uncataloguedStack } from "../src/lib/projects";

const line = (s = "") => console.log(s);
const laneNames = (ids: string[]) => ids.map((id) => laneById[id as keyof typeof laneById]?.short ?? id).join(", ");
const PLACEHOLDER = /\[[^\]]+\]/;

line("predeploy check");
line("=".repeat(60));

// 1. Status.
for (const [status, title] of [
  ["planned", "Planned"],
  ["in-progress", "In progress"],
] as const) {
  const list = projects.filter((p) => p.status === status);
  line(`\n${title} (${list.length})`);
  for (const p of list) line(`  - ${p.name}  [${laneNames(p.lanes)}]${p.flagshipOf ? "  flagship" : ""}`);
}

// 2. Placeholders in rendered copy.
const placeholders = new Map<string, string[]>();
const note = (key: string, where: string) => placeholders.set(key, [...(placeholders.get(key) ?? []), where]);
for (const p of projects) {
  const fields: [string, string][] = [
    ["hook", p.hook],
    ["title", p.title],
    ["challenge", p.challenge],
    ...p.bullets.map((b, i) => [`bullet ${i + 1}`, b] as [string, string]),
    ...p.stack.map((s) => ["stack", s] as [string, string]),
    ...p.decisions.map((d) => [`decision "${d.title}"`, d.detail] as [string, string]),
    ...p.architecture.nodes.map((n) => [`node "${n.label}"`, `${n.label} ${n.why}`] as [string, string]),
    ...p.metrics.map((m) => [`metric "${m.label}"`, `${m.value} ${m.label}`] as [string, string]),
  ];
  for (const [where, text] of fields) if (PLACEHOLDER.test(text)) note(p.name, where);
}
for (const r of experience) {
  for (const b of r.bullets) if (PLACEHOLDER.test(b)) note(`Experience: ${r.title}, ${r.org}`, "bullet");
  if (PLACEHOLDER.test(r.location)) note(`Experience: ${r.title}, ${r.org}`, "location");
  for (const t of r.tech) if (PLACEHOLDER.test(t)) note(`Experience: ${r.title}, ${r.org}`, "tech");
}
line(`\nBracketed placeholders still showing (${placeholders.size})`);
for (const [key, where] of placeholders) line(`  - ${key}: ${[...new Set(where)].join(", ")}`);
if (placeholders.size === 0) line("  none");

// 3. Unconfirmed fields.
line(`\nUnconfirmed fields (${Object.keys(unconfirmed).length})`);
for (const [slug, text] of Object.entries(unconfirmed)) {
  const p = projects.find((x) => x.slug === slug);
  line(`  - ${p?.name ?? slug}: ${text}`);
}

// 4. Links.
const missing = projects.filter((p) => p.status === "shipped" && !p.noPublicCode && !(p.links && p.links.length));
line(`\nShipped without a public link (${missing.length})`);
for (const p of missing) line(`  - ${p.name}: add a link in src/data/projects.ts`);
const writeupOnly = projects.filter((p) => p.noPublicCode);
line(`\nWrite-up only by design (${writeupOnly.length})`);
for (const p of writeupOnly) line(`  - ${p.name}`);

// 5. Content checks.
const problems: string[] = [];
const scan = (label: string, text: string) => {
  if (/—/.test(text)) problems.push(`${label}: contains an em dash`);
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
experience.forEach((r) => r.bullets.forEach((b) => scan(`experience ${r.title}`, b)));
const seen = new Set<string>();
for (const p of projects) {
  if (seen.has(p.slug)) problems.push(`duplicate slug ${p.slug}`);
  seen.add(p.slug);
}
for (const s of uncataloguedStack()) problems.push(`stack string "${s}" has no entry in src/data/tech.ts (it will show without a category)`);

line(`\nContent checks (${problems.length} issue${problems.length === 1 ? "" : "s"})`);
for (const p of problems) line(`  ! ${p}`);
if (problems.length === 0) line("  ok");

line(`\nFeatured on the default view: ${projects.filter((p) => p.featured && p.status === "shipped").map((p) => p.name).join(", ")}`);
line(`Site URL: ${site.url}${process.env.NEXT_PUBLIC_SITE_URL ? "" : "  (default; set NEXT_PUBLIC_SITE_URL before deploying)"}`);
line("");
