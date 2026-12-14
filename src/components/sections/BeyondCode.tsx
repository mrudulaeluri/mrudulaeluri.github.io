import { site } from "@/data/site";
import { Section } from "@/components/ui/Section";

type Item = (typeof site.beyondCode)[number];

function Card({ item }: { item: Item }) {
  const body = (
    <>
      <span className="beyond-dot" aria-hidden="true" />
      <h3 className="beyond-title">{item.title}</h3>
      {item.link ? (
        <svg
          viewBox="0 0 16 16"
          width="15"
          height="15"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="beyond-arrow"
        >
          <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
        </svg>
      ) : (
        <span aria-hidden="true" />
      )}
      <p className="beyond-detail">{item.detail}</p>
      {item.link && <span className="sr-only"> (opens in new tab)</span>}
    </>
  );
  // A card with a link is the link; one without is plain content, out of the tab order.
  return item.link ? (
    <a href={item.link} target="_blank" rel="noopener noreferrer" className="beyond-card">
      {body}
    </a>
  ) : (
    <div className="beyond-card">
      {body}
    </div>
  );
}

export function BeyondCode() {
  return (
    <Section id="beyond">
      <ul className="beyond-grid">
        {site.beyondCode.map((b) => (
          <li key={b.title}>
            <Card item={b} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
