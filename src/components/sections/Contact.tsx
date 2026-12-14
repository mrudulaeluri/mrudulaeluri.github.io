"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { site } from "@/data/site";
import { Section } from "@/components/ui/Section";
import { CursorField, CursorText } from "@/components/hero/CursorText";
import { WindowDots } from "@/components/ui/WindowDots";
import { usePrefersReducedMotion } from "@/lib/hooks";

const EASE = [0.25, 1, 0.5, 1] as const;
const VIEWPORT = { once: true, amount: 0.25 } as const;

/* ---------- Icons ---------- */

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const CopyIcon = () => (
  <Icon>
    <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
    <path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" />
  </Icon>
);
const CheckIcon = () => (
  <Icon>
    <path d="M3 8.5l3.2 3.2L13 4.8" />
  </Icon>
);
const MailIcon = () => (
  <Icon>
    <rect x="1.75" y="3.25" width="12.5" height="9.5" rx="1.5" />
    <path d="M2.2 4.4L8 8.6l5.8-4.2" />
  </Icon>
);
const ArrowOut = () => (
  <Icon>
    <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
  </Icon>
);
const ArrowRight = () => (
  <Icon>
    <path d="M2.5 8h11M9.5 4l4 4-4 4" />
  </Icon>
);
const DocIcon = () => (
  <svg
    viewBox="0 0 20 20"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M11.5 2.5h-5a1.5 1.5 0 0 0-1.5 1.5v12a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5V6z" />
    <path d="M11.5 2.5V6H15M8 10.5h4M8 13.5h4" />
  </svg>
);

/* ---------- Pieces ---------- */

/** Fades and rises once when scrolled into view. Under reduced motion it is simply there. */
function Rise({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduced = usePrefersReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.24, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** One row inside the window. Each owns a lane color (data-lane) that it takes on hover. */
function Channel({
  title,
  detail,
  lane,
  href,
  external = false,
  glyph,
}: {
  title: string;
  detail: string;
  lane: string;
  href: string;
  external?: boolean;
  glyph: ReactNode;
}) {
  const body = (
    <>
      <span className="contact-glyph" aria-hidden="true">
        {glyph}
      </span>
      <span className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <span className="contact-row-title">{title}</span>
        <span className="truncate font-mono text-xs text-muted sm:text-[0.8rem]">{detail}</span>
      </span>
      <span className="contact-arrow" data-dir={external ? "out" : "right"}>
        {external ? <ArrowOut /> : <ArrowRight />}
      </span>
      {external && <span className="sr-only"> (opens in new tab)</span>}
    </>
  );
  return external ? (
    <a href={href} className="contact-row" data-lane={lane} target="_blank" rel="noopener noreferrer">
      {body}
    </a>
  ) : (
    <Link href={href} className="contact-row" data-lane={lane}>
      {body}
    </Link>
  );
}

/** Wall-clock time where Mrudula is. Client only, so the server and browser never disagree. */
function LocalTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: site.contact.timeZone });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);
  if (!time) return null;
  return (
    <span className="contact-term-time">
      <span className="sr-only">Local time </span>
      {time} {site.contact.timeZoneLabel}
    </span>
  );
}

type CopyState = "idle" | "copied" | "manual";

/**
 * The contact window: the hero's app window again, this time holding the address,
 * its two actions, the three channels as rows and a terminal line that answers
 * `locate` and confirms a copy.
 */
function ContactWindow() {
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = useState(false);
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const copy = async () => {
    let next: CopyState = "copied";
    try {
      await navigator.clipboard.writeText(site.email);
    } catch {
      // No clipboard access: print the address in the terminal line, ready to select.
      next = "manual";
    }
    setCopyState(next);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopyState("idle"), next === "copied" ? 2000 : 6000);
  };

  const [user, domain] = site.email.split("@");

  return (
    <motion.div
      className="contact-window"
      data-shown={shown || reduced}
      initial={reduced ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      onViewportEnter={() => setShown(true)}
      transition={{ duration: 0.25, delay: 0.1, ease: EASE }}
    >
      <div className="contact-window-bar" aria-hidden="true">
        <WindowDots />
        ~/contact/reach-out.sh
      </div>

      <CursorField as="div" className="contact-window-body">
        <a href={`mailto:${site.email}`} className="contact-email" aria-label={`Email ${site.email}`}>
          <CursorText text={`${user} @${domain}`} label={site.email} radius={70} joinWords />
        </a>
        <div className="mt-5 flex flex-wrap items-center gap-3.5">
          <button type="button" onClick={copy} className="contact-btn contact-btn-copy" data-copied={copyState === "copied"}>
            {copyState === "copied" ? <CheckIcon /> : <CopyIcon />}
            {copyState === "copied" ? "Copied" : "Copy address"}
          </button>
          <a href={`mailto:${site.email}`} className="contact-btn contact-btn-mail">
            <MailIcon />
            Open in mail app
          </a>
        </div>
      </CursorField>

      <Channel
        title="LinkedIn"
        detail={site.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\//, "")}
        lane="ai"
        href={site.linkedin}
        external
        glyph="in"
      />
      <Channel title="GitHub" detail={site.github.replace(/^https?:\/\//, "")} lane="quant" href={site.github} external glyph="</>" />
      <Channel title="Resume" detail="/resume" lane="dataeng" href="/resume" glyph={<DocIcon />} />

      <div className="contact-term">
        <span className="sr-only" role="status" aria-live="polite">
          {copyState === "copied" ? "Email address copied to clipboard" : copyState === "manual" ? `Copy failed. The address is ${site.email}` : ""}
        </span>
        <span className="min-w-0">
          <span className="contact-term-prompt" aria-hidden="true">
            ${" "}
          </span>
          {copyState === "copied" && (
            <span aria-hidden="true">
              pbcopy <span className="contact-term-prompt">✓ email copied to clipboard</span>
            </span>
          )}
          {copyState === "manual" && (
            <span>
              echo <span className="select-all">{site.email}</span>
            </span>
          )}
          {copyState === "idle" && (
            <span>
              <span aria-hidden="true">locate {site.firstName.toLowerCase()} → </span>
              {site.contact.locate}
              <span className="contact-term-cursor" aria-hidden="true" />
            </span>
          )}
        </span>
        <LocalTime />
      </div>
    </motion.div>
  );
}

export function Contact() {
  const reduced = usePrefersReducedMotion();
  const { contact } = site;
  const words = contact.line.split(" ");
  const last = words.pop();

  return (
    <Section id="contact">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)] lg:gap-14">
        <Rise>
          <h3 className="contact-headline">
            {words.join(" ")}{" "}
            <span className="contact-mark">
              <motion.span
                className="contact-mark-band"
                aria-hidden="true"
                initial={reduced ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.25, delay: 0.3, ease: EASE }}
              />
              {last}
            </span>
          </h3>
          <p className="mt-6 max-w-[30rem] text-lg leading-relaxed text-fg">{contact.sub}</p>
          <p className="contact-status section-label mt-7">
            <span className="status-dot" aria-hidden="true" />
            {contact.status}
          </p>
        </Rise>

        <ContactWindow />
      </div>
    </Section>
  );
}
