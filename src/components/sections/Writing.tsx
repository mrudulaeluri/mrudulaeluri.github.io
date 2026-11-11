import { site } from "@/data/site";
import { Section } from "@/components/ui/Section";

export function Writing() {
  return (
    <Section id="writing" label="docs/" title="Writing & Research">
      <ul className="grid max-w-3xl gap-4">
        {site.writing.map((w) => (
          <li key={w.title} className="card px-5 py-5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted">
              <span>{w.venue}</span>
              <span aria-hidden="true">·</span>
              <span className="text-warn">{w.status}</span>
            </div>
            <h3 className="mt-2 text-lg font-semibold">{w.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{w.summary}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
