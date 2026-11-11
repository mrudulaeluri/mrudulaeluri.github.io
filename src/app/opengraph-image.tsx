import { site } from "@/data/site";
import { OG_SIZE, renderOg } from "@/lib/og";

export const dynamic = "force-static";
export const alt = `${site.name}: AI systems and the backends that keep them running`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return renderOg({
    kicker: "mrudula eluri · systems map",
    title: site.positioning,
    lanes: ["ai", "backend", "fullstack", "cloud", "ml", "dataeng", "datasci", "systems", "quant"],
    footer: "MS Computer Science, ASU · 4.0 GPA",
  });
}
