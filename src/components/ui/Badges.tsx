import { laneById, type LaneId } from "@/data/lanes";
import type { Status } from "@/data/types";
import { splitBold, statusLabel } from "@/lib/projects";

const statusStyles: Record<Status, { ring: string; text: string; dot: string }> = {
  shipped: {
    ring: "border-[color-mix(in_oklab,var(--good)_50%,transparent)]",
    text: "text-good",
    dot: "bg-good",
  },
  "in-progress": {
    ring: "border-[color-mix(in_oklab,var(--warn)_55%,transparent)]",
    text: "text-warn",
    dot: "bg-warn",
  },
  planned: {
    ring: "border-dashed border-line-strong",
    text: "text-muted",
    dot: "bg-transparent border border-muted",
  },
};

export function StatusBadge({ status, className = "" }: { status: Status; className?: string }) {
  const s = statusStyles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[11px] leading-4 ${s.ring} ${s.text} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {statusLabel[status]}
    </span>
  );
}

export function LaneDots({ lanes, size = 8 }: { lanes: LaneId[]; size?: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Lanes: ${lanes.map((l) => laneById[l].name).join(", ")}`}>
      {lanes.map((l) => (
        <span
          key={l}
          data-lane={l}
          title={laneById[l].name}
          className="rounded-full"
          style={{ width: size, height: size, background: "var(--lane)" }}
        />
      ))}
    </span>
  );
}

export function LaneChip({ lane, small = false }: { lane: LaneId; small?: boolean }) {
  const l = laneById[lane];
  return (
    <span data-lane={lane} data-active="true" className={`chip ${small ? "px-2 py-0.5 text-[11px]" : ""}`}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--lane)" }} aria-hidden="true" />
      {l.short}
    </span>
  );
}

export function TechTags({ stack, limit }: { stack: string[]; limit?: number }) {
  const shown = limit ? stack.slice(0, limit) : stack;
  const rest = limit ? stack.length - shown.length : 0;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Tech stack">
      {shown.map((s) => (
        <li key={s} className="rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] text-muted">
          {s}
        </li>
      ))}
      {rest > 0 && (
        <li className="rounded-md px-1.5 py-0.5 font-mono text-[11px] text-muted" title={stack.slice(limit).join(", ")}>
          +{rest}
        </li>
      )}
    </ul>
  );
}

/** Renders a project-bank bullet with its bold markers. */
export function Bullet({ text }: { text: string }) {
  return (
    <>
      {splitBold(text).map((part, i) =>
        part.bold ? (
          <strong key={i} className="font-semibold text-fg">
            {part.text}
          </strong>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  );
}
