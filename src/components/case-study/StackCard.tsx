import type { Project } from "@/data/projects";
import { groupedStack } from "@/lib/projects";

/**
 * The stack. Grouped into Languages, Frameworks, Data and Infrastructure from
 * the tech catalog, unless the project brings its own groups.
 */
export function StackCard({ p }: { p: Project }) {
  const groups = p.stackGroups
    ? p.stackGroups.map((g) => ({
        category: g.title,
        items: g.items.map((label) => ({ label })),
      }))
    : groupedStack(p);
  return (
    <div className="cs-card cs-side">
      <h2 className="cs-side-h cs-side-h-big">
        <span className="cs-marker">{p.paper ? "Systems covered" : "Stack"}</span>
      </h2>
      <div className="cs-side-body">
        {groups.length === 0 && <p className="cs-ph">Stack coming soon.</p>}
        {groups.map((g) => (
          <div key={g.category}>
            <h3 className="cs-kicker">{g.category}</h3>
            <ul className="cs-chips">
              {g.items.map((it) => (
                <li key={it.label} className="cs-chip">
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
