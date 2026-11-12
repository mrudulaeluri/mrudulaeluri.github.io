import data from "@/data/generated/github.json";
import { site } from "@/data/site";
import { HeatmapHover } from "./HeatmapHover";

interface Calendar {
  user: string;
  fetchedAt: string;
  total: number;
  weeks: [string, number][][];
}

export const CELL = 12;
export const GAP = 3;
export const LEFT = 28;
export const TOP = 16;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * A year of GitHub contributions, fetched at build time by scripts/fetch-github.mjs.
 * Cells are drawn as one path per intensity level (five paths in total) to keep
 * the DOM small; a tiny client overlay provides the hover tooltip.
 * Renders nothing when the data file is empty so the build never depends on the API.
 */
export function GithubHeatmap() {
  const cal = data as Calendar | null;
  if (!cal || !cal.weeks?.length) return null;

  const max = Math.max(1, ...cal.weeks.flat().map(([, n]) => n));
  const level = (n: number) => (n === 0 ? 0 : n >= max * 0.75 ? 4 : n >= max * 0.5 ? 3 : n >= max * 0.25 ? 2 : 1);
  const fills = [
    "var(--line)",
    "color-mix(in oklab, var(--accent) 30%, transparent)",
    "color-mix(in oklab, var(--accent) 55%, transparent)",
    "color-mix(in oklab, var(--accent) 80%, transparent)",
    "var(--accent)",
  ];
  const paths: string[] = ["", "", "", "", ""];
  const months: { x: number; label: string }[] = [];
  let lastMonth = -1;
  cal.weeks.forEach((week, wi) => {
    const first = week[0]?.[0];
    const month = first ? new Date(first).getUTCMonth() : -1;
    if (month >= 0 && month !== lastMonth && wi < cal.weeks.length - 1) months.push({ x: LEFT + wi * (CELL + GAP), label: MONTHS[month] });
    if (month >= 0) lastMonth = month;
    week.forEach(([, n], di) => {
      const x = LEFT + wi * (CELL + GAP);
      const y = TOP + di * (CELL + GAP);
      paths[level(n)] += `M${x + 2} ${y}h${CELL - 4}a2 2 0 0 1 2 2v${CELL - 4}a2 2 0 0 1-2 2h-${CELL - 4}a2 2 0 0 1-2-2v-${CELL - 4}a2 2 0 0 1 2-2z`;
    });
  });
  const width = cal.weeks.length * (CELL + GAP) + LEFT;
  const height = 7 * (CELL + GAP) + TOP + 2;

  return (
    <figure className="card card-static mt-8 p-5">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-heading text-base font-semibold">{cal.total.toLocaleString()} contributions on GitHub in the last year</span>
        <a href={site.github} target="_blank" rel="noreferrer" className="link font-mono text-xs text-muted">
          @{cal.user}
        </a>
      </figcaption>
      <div className="mt-4 overflow-x-auto">
        <HeatmapHover weeks={cal.weeks} width={width} height={height}>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            width={width}
            height={height}
            role="img"
            aria-label={`Contribution heatmap: ${cal.total} contributions over the last ${cal.weeks.length} weeks, most recent day ${cal.weeks.at(-1)?.at(-1)?.[0]}.`}
            className="block"
          >
            {months.map((m) => (
              <text key={m.x} x={m.x} y={10} fontFamily="var(--font-mono)" fontSize={9} fill="var(--muted)">
                {m.label}
              </text>
            ))}
            {["Mon", "Wed", "Fri"].map((d, i) => (
              <text key={d} x={0} y={TOP + (i * 2 + 1) * (CELL + GAP) + CELL - 2} fontFamily="var(--font-mono)" fontSize={9} fill="var(--muted)">
                {d}
              </text>
            ))}
            {paths.map((d, i) => d && <path key={i} d={d} fill={fills[i]} />)}
          </svg>
        </HeatmapHover>
      </div>
      <div className="mt-3 flex items-center justify-end gap-1.5 font-mono text-[10px] text-muted">
        less
        {fills.map((f, i) => (
          <span key={i} className="inline-block h-2.5 w-2.5 rounded-[2px]" style={{ background: f }} aria-hidden="true" />
        ))}
        more
      </div>
    </figure>
  );
}
