import { site } from "@/data/site";
import { Section } from "@/components/ui/Section";

export function BeyondCode() {
  return (
    <Section id="beyond" label="misc/" title="Beyond Code">
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {site.beyondCode.map((b) => (
          <li key={b.title} className="card flex items-start gap-3 px-4 py-4">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
            <div>
              <h3 className="font-heading text-base font-medium">{b.title}</h3>
              <p className="font-mono text-xs text-muted">{b.detail}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 font-mono text-xs text-muted">
        <span className="text-fg">Earlier work:</span> {site.earlierWork.title}. {site.earlierWork.detail}{" "}
        <a href={site.earlierWork.link} className="underline decoration-line-strong underline-offset-4 hover:text-fg" target="_blank" rel="noreferrer">
          Repo
        </a>
      </p>
    </Section>
  );
}
