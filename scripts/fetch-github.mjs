/**
 * Fetches the last year of GitHub contributions at build time and writes
 * src/data/generated/github.json. Uses GITHUB_TOKEN when set, otherwise the
 * gh CLI. If neither works, the existing file is kept (or an empty one is
 * written) and the build continues; the heatmap hides itself when data is null.
 *
 *   node scripts/fetch-github.mjs
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const USER = "mrudulaeluri29";
const OUT = path.resolve("src/data/generated/github.json");
const query = `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } } } }`;

async function viaToken(token) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "portfolio-build" },
    body: JSON.stringify({ query, variables: { login: USER } }),
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  const json = await res.json();
  return json.data.user.contributionsCollection.contributionCalendar;
}

function viaGh() {
  // The body goes through stdin so no shell quoting is involved on any platform.
  const raw = execFileSync(process.platform === "win32" ? "gh.exe" : "gh", ["api", "graphql", "--input", "-"], {
    encoding: "utf8",
    input: JSON.stringify({ query, variables: { login: USER } }),
    stdio: ["pipe", "pipe", "ignore"],
  });
  return JSON.parse(raw).data.user.contributionsCollection.contributionCalendar;
}

async function main() {
  await fs.mkdir(path.dirname(OUT), { recursive: true });
  let calendar = null;
  try {
    calendar = process.env.GITHUB_TOKEN ? await viaToken(process.env.GITHUB_TOKEN) : viaGh();
  } catch (err) {
    console.log(`fetch-github: skipped (${err instanceof Error ? err.message : String(err)})`);
  }
  if (calendar) {
    const data = {
      user: USER,
      fetchedAt: new Date().toISOString().slice(0, 10),
      total: calendar.totalContributions,
      weeks: calendar.weeks.map((w) => w.contributionDays.map((d) => [d.date, d.contributionCount])),
    };
    await fs.writeFile(OUT, JSON.stringify(data));
    console.log(`fetch-github: ${data.total} contributions over ${data.weeks.length} weeks`);
    return;
  }
  try {
    await fs.access(OUT);
    console.log("fetch-github: keeping the existing data file");
  } catch {
    await fs.writeFile(OUT, "null");
    console.log("fetch-github: wrote an empty data file, the heatmap will be hidden");
  }
}

main();
