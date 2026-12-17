"use client";

import Link from "next/link";
import { laneById, type LaneId } from "@/data/lanes";
import { useUI } from "@/components/providers/UIProvider";

/** The project's lanes. Each row opens that lane in the Projects section. */
export function LaneRows({ lanes, flagships }: { lanes: LaneId[]; flagships: LaneId[] }) {
  const ui = useUI();
  return (
    <ul className="cs-lanerows">
      {lanes.map((l) => (
        <li key={l} data-lane={l}>
          <Link href="/#projects" className="cs-lanerow" onClick={() => ui.setLane(l)}>
            <span className="cs-lanerow-name">{laneById[l].name}</span>
            {flagships.includes(l) ? <span className="cs-flag-solid">☆ flagship</span> : <Arrow />}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The lanes above the project's name, as pills. Each opens that lane in the Projects section. */
export function LanePills({ lanes }: { lanes: LaneId[] }) {
  const ui = useUI();
  return (
    <>
      {lanes.map((l) => (
        <Link key={l} href="/#projects" data-lane={l} className="cs-lanedot" onClick={() => ui.setLane(l)}>
          <i aria-hidden="true" />
          {laneById[l].short}
        </Link>
      ))}
    </>
  );
}

export function Arrow({ left = false }: { left?: boolean }) {
  return (
    <svg
      className="cs-arrow"
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={left ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}
