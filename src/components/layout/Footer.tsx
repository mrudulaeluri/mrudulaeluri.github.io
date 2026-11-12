import { site } from "@/data/site";

export function Footer() {
  return (
    <footer className="print-hidden relative mt-24 border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 font-mono text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>SHEET 1 OF 1</span>
          <span aria-hidden="true">·</span>
          <span>REV 2026.11</span>
          <span aria-hidden="true">·</span>
          <span>SCALE 1:1</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <a href={site.github} className="hover:text-fg" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={site.linkedin} className="hover:text-fg" target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a href={`mailto:${site.email}`} className="hover:text-fg">
            {site.email}
          </a>
        </div>
      </div>
    </footer>
  );
}
