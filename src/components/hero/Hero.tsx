"use client";

import { preload } from "react-dom";
import { site } from "@/data/site";
import { Portrait } from "./Portrait";
import { CursorField, CursorText } from "./CursorText";

export function Hero() {
  // The portrait is the largest image above the fold, so ask for it before hydration.
  preload(site.portrait.src, { as: "image", imageSrcSet: site.portrait.srcSet, fetchPriority: "high" });

  return (
    <CursorField className="hero relative isolate mx-auto grid max-w-7xl items-center gap-12 px-4 pb-14 pt-6 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:gap-10 lg:pt-12">
      <div className="hero-rise relative z-10 max-w-2xl">
        <p className="hero-hl is-on section-label inline-flex items-center gap-2" data-lane="fullstack">
          <span className="status-dot" aria-hidden="true" />
          open to full-time and internship roles
        </p>
        <CursorText as="h1" text={site.name} radius={50} stackWords spotlight className="hero-name mt-5" />
        <CursorText as="p" text={site.positioning} radius={70} autoplay className="hero-line mt-7" />
        <p className="hero-hl is-on mt-5 w-fit text-base leading-relaxed text-muted" data-lane="ai">
          {site.subtitle}
        </p>
        <div className="mt-7 flex flex-wrap gap-2.5">
          <a href={site.resume} className="btn btn-primary hero-btn" target="_blank" rel="noreferrer">
            Resume
          </a>
          <a href={site.github} className="btn hero-btn" data-lane="ml" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={site.linkedin} className="btn hero-btn" data-lane="backend" target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a href={`mailto:${site.email}`} className="btn hero-btn" data-lane="dataeng">
            Email
          </a>
        </div>
        <p className="hero-hl hero-hl-shadow mt-7 w-fit font-heading text-sm font-medium text-[var(--fg-strong)]" data-lane="ember">
          {site.location}
        </p>
      </div>

      <div className="w-full max-lg:relative lg:justify-self-center">
        {/* Solid color block behind the portrait: right side of the hero on desktop, a band on smaller screens. */}
        <div className="hero-block" aria-hidden="true" />
        <div className="hero-rise-photo relative z-[1]">
          <Portrait />
        </div>
      </div>
    </CursorField>
  );
}
