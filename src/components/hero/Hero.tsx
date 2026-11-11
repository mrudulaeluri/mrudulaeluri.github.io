"use client";

import dynamic from "next/dynamic";
import { site } from "@/data/site";
import { RadialMap } from "./RadialMap";

const SystemsMap = dynamic(() => import("./SystemsMap").then((m) => m.SystemsMap), {
  ssr: false,
  loading: () => <div className="aspect-square w-full" aria-hidden="true" />,
});

function Icon({ name }: { name: "github" | "linkedin" | "mail" | "doc" }) {
  const common = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", "aria-hidden": true } as const;
  switch (name) {
    case "github":
      return (
        <svg {...common}>
          <path
            fill="currentColor"
            d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.6 9.6 0 0 1 12 6.84c.85 0 1.71.11 2.51.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"
          />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...common}>
          <path
            fill="currentColor"
            d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002ZM7 8.48H3V21h4V8.48Zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.68-2.91V8.48Z"
          />
        </svg>
      );
    case "mail":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="2" />
          <path d="m3 7 9 6 9-6" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case "doc":
      return (
        <svg {...common}>
          <path d="M6 2h8l5 5v15H6V2Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M14 2v5h5M9 13h6M9 17h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
}

export function Hero() {
  return (
    <section className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-10 pt-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:pt-16">
      <div className="max-w-xl">
        <p className="section-label flex items-center gap-2">
          <span className="status-dot" aria-hidden="true" />
          open to full-time and internship roles
        </p>
        <h1 className="mt-5 text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-[3.4rem]">
          {site.name}
        </h1>
        <p className="mt-4 max-w-lg font-heading text-xl font-medium text-fg sm:text-2xl">
          {site.positioning}
        </p>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">{site.subtitle}</p>
        <div className="mt-7 flex flex-wrap gap-2.5">
          <a href={site.resume} className="btn btn-primary" target="_blank" rel="noreferrer">
            <Icon name="doc" />
            Resume
          </a>
          <a href={site.github} className="btn" target="_blank" rel="noreferrer">
            <Icon name="github" />
            GitHub
          </a>
          <a href={site.linkedin} className="btn" target="_blank" rel="noreferrer">
            <Icon name="linkedin" />
            LinkedIn
          </a>
          <a href={`mailto:${site.email}`} className="btn">
            <Icon name="mail" />
            Email
          </a>
        </div>
        <p className="mt-6 font-mono text-xs text-muted">{site.location}</p>
      </div>

      <div className="relative mx-auto w-full max-w-[560px]">
        <div className="hidden md:block">
          <SystemsMap />
        </div>
        <div className="flex justify-center md:hidden">
          <RadialMap />
        </div>
        <p className="mt-2 text-center font-mono text-[11px] text-muted">
          nine lanes · {"projects orbit their home lane · "}
          <span className="hidden md:inline">hover a lane, click to filter</span>
          <span className="md:hidden">tap a lane to filter</span>
        </p>
      </div>
    </section>
  );
}
