import type { ReactNode } from "react";
import { site } from "@/data/site";
import { Section } from "@/components/ui/Section";

export function BeyondCode({ heatmap }: { heatmap?: ReactNode }) {
  return (
    <Section id="beyond">
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {site.beyondCode.map((b) => (
          <li key={b.title} className="card flex items-start gap-3 px-4 py-4">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: "var(--lane)" }} aria-hidden="true" />
            <div>
              <h3 className="font-heading text-base font-semibold">{b.title}</h3>
              <p className="font-mono text-xs text-muted">{b.detail}</p>
            </div>
          </li>
        ))}
      </ul>
      {heatmap}
      <p className="mt-6 font-mono text-xs text-muted">
        <span className="text-fg">Earlier work:</span> {site.earlierWork.title}. {site.earlierWork.detail}{" "}
        <a href={site.earlierWork.link} className="link" target="_blank" rel="noreferrer">
          Repo
        </a>
      </p>
    </Section>
  );
}
