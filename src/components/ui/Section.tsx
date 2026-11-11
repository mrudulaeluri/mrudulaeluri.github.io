import type { ReactNode } from "react";

export function Section({
  id,
  label,
  title,
  intro,
  children,
  className = "",
}: {
  id: string;
  label: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`mx-auto max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 ${className}`}>
      <header className="mb-8 max-w-2xl">
        <p className="section-label">{label}</p>
        <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{title}</h2>
        {intro && <div className="mt-3 text-base leading-relaxed text-muted">{intro}</div>}
      </header>
      {children}
    </section>
  );
}
