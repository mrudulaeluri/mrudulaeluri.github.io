import type { LaneId } from "@/data/lanes";

const paths: Record<LaneId | "all", string> = {
  all: "M4 6h16M4 12h16M4 18h16",
  ai: "M12 3v3M12 18v3M3 12h3M18 12h3M7 7l2 2M15 15l2 2M7 17l2-2M15 9l2-2M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z",
  ml: "M4 20V10M10 20V4M16 20v-8M22 20H2M4 10l6-6 6 8 6-4",
  fullstack: "M4 5h16v5H4zM4 14h16v5H4zM7 7.5h.01M7 16.5h.01",
  backend: "M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01M12 10v4",
  dataeng: "M3 6c0-1.7 4-3 9-3s9 1.3 9 3-4 3-9 3-9-1.3-9-3Zm0 0v12c0 1.7 4 3 9 3s9-1.3 9-3V6M3 12c0 1.7 4 3 9 3s9-1.3 9-3",
  datasci: "M3 20h18M5 16l4-5 4 3 6-8M19 6h-3M19 6v3",
  cloud: "M7 18a4 4 0 0 1-.6-7.95A6 6 0 0 1 18 8.5a4.5 4.5 0 0 1-.5 9.5H7Z",
  systems: "M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3M6 6h12v12H6zM10 10h4v4h-4z",
  quant: "M3 17l5-6 4 3 4-6 5-3M3 21h18M18 5h3v3",
};

export function LaneIcon({ lane, size = 18, className = "" }: { lane: LaneId | "all"; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={paths[lane]} />
    </svg>
  );
}
