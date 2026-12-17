import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { laneById, projectToneColor, type LaneId } from "@/data/lanes";
import { site } from "@/data/site";

export const OG_SIZE = { width: 1200, height: 630 };

async function font(file: string) {
  return readFile(path.join(process.cwd(), "node_modules", "@fontsource", file));
}

export async function ogFonts() {
  const [grotesk, mono] = await Promise.all([
    font("space-grotesk/files/space-grotesk-latin-700-normal.woff"),
    font("jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff"),
  ]);
  return [
    { name: "Space Grotesk", data: grotesk, weight: 700 as const, style: "normal" as const },
    { name: "JetBrains Mono", data: mono, weight: 500 as const, style: "normal" as const },
  ];
}

/** Shared OpenGraph card. Night Ops palette, a corner of the systems grid, and a lane-colored node. */
export async function renderOg({
  kicker,
  title,
  lanes,
  footer, projectColors,
}: {
  kicker: string;
  title: string;
  lanes: LaneId[];
  footer: string;
  /** Use the colors lanes take in the Projects section. */
  projectColors?: boolean;
}) {
  const fonts = await ogFonts();
  const colors = lanes.map((l) => (projectColors ? projectToneColor(l, "dark") : laneById[l].dark));
  const accent = colors[0] ?? "#22d3ee";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "#070b16",
          backgroundImage:
            "linear-gradient(rgba(34,211,238,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.08) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          color: "#e6edf7",
          fontFamily: "Space Grotesk",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -120,
            top: -120,
            width: 420,
            height: 420,
            borderRadius: 999,
            background: `radial-gradient(circle, ${accent}55 0%, transparent 65%)`,
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: "JetBrains Mono", fontSize: 24, color: "#9aa9c0" }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 999,
              border: `3px solid ${accent}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: accent,
              fontSize: 18,
            }}
          >
            ME
          </div>
          <span>{kicker}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: title.length > 70 ? 46 : 58, lineHeight: 1.1, fontWeight: 700, maxWidth: 1000 }}>{title}</div>
          <div style={{ display: "flex", gap: 10 }}>
            {colors.map((c, i) => (
              <div key={i} style={{ width: 18, height: 18, borderRadius: 999, background: c }} />
            ))}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "JetBrains Mono", fontSize: 22, color: "#9aa9c0" }}>
          <span>{footer}</span>
          <span>{site.url.replace(/^https?:\/\//, "")}</span>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
