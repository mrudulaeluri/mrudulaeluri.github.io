import Link from "next/link";
import { inProgressProjects } from "@/lib/projects";
import { LaneDots } from "@/components/ui/Badges";

export function CurrentlyBuilding() {
  const list = inProgressProjects();
  return (
    <section id="building" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6">
      <div className="card px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-heading text-lg font-bold">
            <span className="section-label mr-3 align-middle">now</span>
            Currently building
          </h2>
          <p className="font-mono text-xs text-muted">{list.length} in progress</p>
        </div>
        <ul className="mt-4 flex flex-wrap gap-2">
          {list.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/projects/${p.slug}`}
                className="chip gap-2 hover:text-fg"
                data-lane={p.lanes[0]}
              >
                <LaneDots lanes={p.lanes} size={6} />
                {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
