import { getProject, visibleProjects } from "@/lib/projects";
import { OG_SIZE, renderOg } from "@/lib/og";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return visibleProjects.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) {
    return renderOg({ kicker: "mrudula eluri", title: "Project", lanes: ["backend"], footer: "" });
  }
  return renderOg({
    kicker: `mrudula eluri · ${p.name}`,
    title: p.hook,
    lanes: p.lanes,
    footer: p.status === "shipped" ? `Shipped · ${p.year}` : `In progress · ${p.year}`,
  });
}
