import type { Project } from "@/data/projects";
import { groupedStack } from "@/lib/projects";
import { TechIcon } from "@/components/ui/TechIcon";
import { iconKeyFor } from "@/components/ui/IconSprite";

/** The stack grouped into Languages, Frameworks, Data and Infrastructure, with logos. */
export function StackCard({ p }: { p: Project }) {
  const groups = groupedStack(p);
  return (
    <div className="card card-static p-5">
      <h2 className="text-lg font-bold">Stack</h2>
      <div className="mt-4 space-y-4">
        {groups.map((g) => (
          <div key={g.category}>
            <h3 className="section-label mb-2">{g.category}</h3>
            <ul className="flex flex-wrap gap-1.5">
              {g.items.map((it) => (
                <li key={it.label} className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2 py-1 font-mono text-xs">
                  <TechIcon iconKey={iconKeyFor(it.tech)} label={it.label} size={13} />
                  {it.label}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
