"use client";

import { site } from "@/data/site";
import { useUI } from "@/components/providers/UIProvider";

export function CopyEmailButton({ className = "btn btn-primary" }: { className?: string }) {
  const { toast } = useUI();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      toast("Email copied");
    } catch {
      toast(site.email);
    }
  };
  return (
    <button type="button" onClick={copy} className={className}>
      Copy email
    </button>
  );
}

export function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20">
      <div className="card relative overflow-hidden px-6 py-10 sm:px-10 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full opacity-40"
          style={{ background: "radial-gradient(closest-side, color-mix(in oklab, var(--accent) 35%, transparent), transparent)" }}
        />
        <p className="section-label">contact</p>
        <h2 className="mt-2 max-w-2xl text-2xl font-bold sm:text-3xl">{site.contact.line}</h2>
        <p className="mt-3 max-w-xl text-muted">
          Email is fastest. I read everything and reply to real messages.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <CopyEmailButton />
          <a href={`mailto:${site.email}`} className="btn">
            {site.email}
          </a>
          <a href={site.linkedin} className="btn" target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a href={site.github} className="btn" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={site.resume} className="btn" target="_blank" rel="noreferrer">
            Resume
          </a>
        </div>
      </div>
    </section>
  );
}
