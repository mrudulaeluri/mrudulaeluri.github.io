"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { experience, type Role, type RoleCategory } from "@/data/experience";
import { Section } from "@/components/ui/Section";
import { WindowDots } from "@/components/ui/WindowDots";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { useUI } from "@/components/providers/UIProvider";

type Tab = "all" | RoleCategory;

/** The two folders of the explorer. Each takes a lane color for its files and their detail. */
const folders: { id: RoleCategory; dir: string; label: string; lane: string }[] = [
  { id: "engineering", dir: "engineering", label: "Engineering", lane: "ai" },
  { id: "teaching", dir: "teaching-and-leadership", label: "Teaching & Leadership", lane: "dataeng" },
];

const tabs: { id: Tab; label: string; lane?: string }[] = [{ id: "all", label: "All" }, ...folders];

const EASE = [0.25, 1, 0.5, 1] as const;

const folderOf = (role: Role) => folders.find((f) => f.id === role.category) ?? folders[0];
const pathOf = (role: Role) => `${folderOf(role).dir}/${role.id}.md`;
const isPlaceholder = (text: string) => /^\[.*\]$/.test(text.trim());

/** A bullet, with any of the role's linked phrases turned into links that open in a new tab. */
function BulletText({ text, links }: { text: string; links?: Record<string, string> }) {
  const phrases = Object.keys(links ?? {}).filter((phrase) => text.includes(phrase));
  if (!links || phrases.length === 0) return <Highlighted text={text} />;
  const escaped = phrases.map((phrase) => phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return (
    <>
      {text.split(new RegExp(`(${escaped.join("|")})`)).map((part, i) =>
        links[part] ? (
          <a key={i} href={links[part]} className="xp-link" target="_blank" rel="noreferrer">
            {part}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          <Highlighted key={i} text={part} />
        ),
      )}
    </>
  );
}

/** Bolds numbers and metric-like tokens inside a bullet. A bare year is a date, not a result. */
function Highlighted({ text }: { text: string }) {
  const parts = text.split(/(\b\d[\d,.]*(?:%|\+|x|ms|M\+|K\+|M|K)?(?:-\d[\d,.]*%?)?\b|\bzero\b)/g);
  return (
    <>
      {parts.map((part, i) =>
        /^(\d|zero)/.test(part) && !/^(19|20)\d{2}$/.test(part) ? (
          <strong key={i} className="xp-num">
            {part}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function Chevron() {
  return (
    <svg className="xp-chevron" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M4.5 2.5 8 6l-3.5 3.5" />
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg className="xp-folder-icon" viewBox="0 0 16 16" aria-hidden="true">
      <path className="is-closed" d="M1.75 4.25c0-.55.45-1 1-1h3.1l1.4 1.5h6c.55 0 1 .45 1 1v6c0 .55-.45 1-1 1H2.75c-.55 0-1-.45-1-1z" />
      <path className="is-open" d="M1.75 12.25v-8c0-.55.45-1 1-1h3.1l1.4 1.5h5c.55 0 1 .45 1 1v1.25M1.75 12.25l1.7-4.6c.15-.4.5-.65.95-.65h9.85c.7 0 1.2.7.95 1.35l-1.2 3.25c-.15.4-.5.65-.95.65z" />
    </svg>
  );
}

/** One role, laid out as the opened file. Placeholders still to be written are left out. */
function RoleDoc({ role }: { role: Role }) {
  const folder = folderOf(role);
  const where = [role.org, role.location].filter((t) => !isPlaceholder(t)).join(" · ");
  const bullets = role.bullets.filter((b) => !isPlaceholder(b));
  const tech = role.tech.filter((t) => !isPlaceholder(t));
  const metrics = role.metrics ?? [];
  return (
    <>
      <p className="xp-cat xp-doc-cat">
        <i aria-hidden="true" />
        {folder.label}
      </p>
      <h3 className="xp-doc-title">
        {role.title}
        {role.course && <span className="xp-doc-course"> ({role.course})</span>}
      </h3>
      <p className="xp-doc-meta">
        {where && <span className="xp-doc-org">{where}</span>}
        <span className="xp-doc-dates">
          {role.start} – {role.end}
        </span>
      </p>
      {metrics.length > 0 && (
        <dl className="xp-metrics" style={{ ["--cells" as string]: metrics.length }}>
          {metrics.map((m) => (
            <div key={m.label} className="xp-metric">
              <dd>{m.value}</dd>
              <dt>{m.label}</dt>
            </div>
          ))}
        </dl>
      )}
      {bullets.length > 0 && (
        <ul className="xp-bullets">
          {bullets.map((b) => (
            <li key={b}>
              <Chevron />
              <span>
                <BulletText text={b} links={role.links} />
              </span>
            </li>
          ))}
        </ul>
      )}
      {tech.length > 0 && (
        <ul className="xp-tags" aria-label="Technologies">
          {tech.map((t) => (
            <li key={t}>
              <i aria-hidden="true" />
              {t}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/**
 * Experience as a small file explorer in an app window, like the hero portrait and the
 * Contact window: roles are files in two folders on the left, the open one reads on the
 * right, and a terminal line along the bottom echoes what the pointer is about to do.
 * Below md the two panes become two views: the list, then the opened file.
 * Styling lives in globals.css (.xp-*).
 */
export function Experience() {
  const reduced = usePrefersReducedMotion();
  const { roleRequest } = useUI();
  const [tab, setTab] = useState<Tab>("all");
  const [openId, setOpenId] = useState(experience[0].id);
  const [collapsed, setCollapsed] = useState<Partial<Record<RoleCategory, boolean>>>({});
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [hoverTab, setHoverTab] = useState<Tab | null>(null);
  const [view, setView] = useState<"list" | "file">("list");
  const windowRef = useRef<HTMLDivElement>(null);
  const treeRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);

  // Another section (a skill in Skills) asked for a role: open it, with its folder showing.
  useEffect(() => {
    const role = roleRequest && experience.find((r) => r.id === roleRequest.id);
    if (!role) return;
    setTab((t) => (t === "all" || t === role.category ? t : "all"));
    setCollapsed((c) => ({ ...c, [role.category]: false }));
    setOpenId(role.id);
    setView("file");
  }, [roleRequest]);

  const shown = folders.filter((f) => tab === "all" || f.id === tab);
  const rolesIn = (id: RoleCategory) => experience.filter((r) => r.category === id);
  const listed = shown.flatMap((f) => rolesIn(f.id));
  const open = experience.find((r) => r.id === openId) ?? experience[0];
  const openFolder = folderOf(open);
  const next = listed[(listed.findIndex((r) => r.id === open.id) + 1) % listed.length];
  const move = (duration: number) => (reduced ? { duration: 0 } : { duration, ease: EASE });

  // The one file that Tab lands on: the open one while it is in the list, else the first.
  const reachable = shown.filter((f) => !collapsed[f.id]).flatMap((f) => rolesIn(f.id));
  const tabStop = reachable.some((r) => r.id === open.id) ? open.id : reachable[0]?.id;

  const selectTab = (id: Tab) => {
    setTab(id);
    if (id !== "all" && open.category !== id) {
      const first = rolesIn(id)[0];
      if (first) setOpenId(first.id);
    }
  };

  // Below md the file replaces the list, so bring the top of the window back into view.
  const settle = (focusBack: boolean) => {
    requestAnimationFrame(() => {
      const win = windowRef.current;
      if (!win || !window.matchMedia("(max-width: 47.99rem)").matches) return;
      const top = win.getBoundingClientRect().top;
      if (top < 80) window.scrollTo({ top: window.scrollY + top - 96, behavior: reduced ? "instant" : "smooth" });
      if (focusBack) backRef.current?.focus({ preventScroll: true });
    });
  };

  const openRole = (id: string, focusBack = true) => {
    setOpenId(id);
    setView("file");
    settle(focusBack);
  };

  const closeFile = () => {
    setView("list");
    requestAnimationFrame(() => treeRef.current?.querySelector<HTMLElement>(`[data-role="${open.id}"]`)?.focus({ preventScroll: true }));
  };

  const onTreeKey = (e: React.KeyboardEvent) => {
    const files = Array.from(treeRef.current?.querySelectorAll<HTMLElement>(".xp-file") ?? []);
    const i = files.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    let to = i;
    if (e.key === "ArrowDown") to = (i + 1) % files.length;
    else if (e.key === "ArrowUp") to = (i - 1 + files.length) % files.length;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = files.length - 1;
    else return;
    e.preventDefault();
    files[to].focus();
  };

  // The terminal line: what is open, or what the pointer is about to do.
  const peekTab = hoverTab && hoverTab !== tab ? hoverTab : null;
  const peekRole = !peekTab && hoverId && hoverId !== open.id ? experience.find((r) => r.id === hoverId) : null;
  const command = peekTab
    ? `ls ${peekTab === "all" ? "~/experience" : `${folders.find((f) => f.id === peekTab)?.dir}/`}`
    : peekRole
      ? `preview ${pathOf(peekRole)}`
      : `open ${pathOf(open)}`;
  const hint = peekTab ? "click to filter" : peekRole ? "click to open" : `${open.start} - ${open.end}`;

  return (
    <Section id="experience">
      <div ref={windowRef} className="xp-window" data-view={view}>
        <div className="xp-bar">
          <span className="xp-bar-title" aria-hidden="true">
            <WindowDots />
            <span>~/experience</span>
          </span>
          <div role="group" aria-label="Filter roles" className="xp-tabs">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                className="xp-tab"
                data-lane={t.lane}
                aria-pressed={tab === t.id}
                onClick={() => selectTab(t.id)}
                onMouseEnter={() => setHoverTab(t.id)}
                onMouseLeave={() => setHoverTab(null)}
                onFocus={() => setHoverTab(t.id)}
                onBlur={() => setHoverTab(null)}
              >
                {t.lane && <i aria-hidden="true" />}
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="xp-main">
          <div ref={treeRef} className="xp-tree" onKeyDown={onTreeKey}>
            <AnimatePresence initial={false}>
              {shown.map((f) => {
                const isOpen = !collapsed[f.id];
                return (
                  <motion.div
                    key={f.id}
                    className="xp-folder"
                    data-lane={f.lane}
                    initial={{ height: 0, opacity: 0, overflow: "hidden" }}
                    animate={{ height: "auto", opacity: 1, transitionEnd: { overflow: "visible" } }}
                    exit={{ height: 0, opacity: 0, overflow: "hidden" }}
                    transition={move(0.25)}
                  >
                    <button
                      type="button"
                      className="xp-folder-head"
                      aria-expanded={isOpen}
                      aria-controls={`xp-folder-${f.id}`}
                      onClick={() => setCollapsed((c) => ({ ...c, [f.id]: isOpen }))}
                    >
                      <Chevron />
                      <FolderIcon />
                      <span>{f.dir}/</span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.ul
                          id={`xp-folder-${f.id}`}
                          className="xp-files"
                          initial={{ height: 0, opacity: 0, overflow: "hidden" }}
                          animate={{ height: "auto", opacity: 1, transitionEnd: { overflow: "visible" } }}
                          exit={{ height: 0, opacity: 0, overflow: "hidden" }}
                          transition={move(0.2)}
                        >
                          {rolesIn(f.id).map((r) => {
                            const current = r.id === open.id;
                            return (
                              <li key={r.id}>
                                <button
                                  type="button"
                                  className="xp-file"
                                  data-role={r.id}
                                  data-peek={peekTab && peekTab !== "all" ? (peekTab === r.category ? "match" : "dim") : undefined}
                                  aria-current={current ? "true" : undefined}
                                  aria-controls="xp-pane"
                                  tabIndex={r.id === tabStop ? 0 : -1}
                                  onClick={() => openRole(r.id)}
                                  onMouseEnter={() => setHoverId(r.id)}
                                  onMouseLeave={() => setHoverId(null)}
                                  onFocus={() => setHoverId(r.id)}
                                  onBlur={() => setHoverId(null)}
                                >
                                  {current && <motion.span layoutId="xp-pill" className="xp-file-pill" transition={move(0.25)} aria-hidden="true" />}
                                  <span className="xp-file-text">
                                    <span className="xp-file-title">
                                      {r.title}
                                      {r.course ? (
                                        <span className="xp-file-org"> ({r.course})</span>
                                      ) : (
                                        r.orgShort && <span className="xp-file-org"> | {r.orgShort}</span>
                                      )}
                                    </span>
                                    <span className="xp-file-dates">
                                      {r.start} – {r.end}
                                    </span>
                                  </span>
                                  {r.end === "Present" && (
                                    <span className="xp-file-live">
                                      <span className="sr-only">Current role</span>
                                    </span>
                                  )}
                                  <span className="xp-file-go" aria-hidden="true">
                                    <Chevron />
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <div id="xp-pane" className="xp-pane" data-lane={openFolder.lane}>
            <div className="xp-pane-bar">
              <button ref={backRef} type="button" className="xp-back" onClick={closeFile}>
                <Chevron />
                All roles
              </button>
              <span className="xp-crumb">
                {openFolder.dir} / {open.id}.md
              </span>
              <span className="xp-cat xp-pane-cat">
                <i aria-hidden="true" />
                {openFolder.label}
              </span>
            </div>
            <div className="xp-doc-frame">
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={open.id}
                  className="xp-doc"
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0, transition: move(0.24) }}
                  exit={reduced ? undefined : { opacity: 0, transition: { duration: 0.09 } }}
                >
                  <RoleDoc role={open} />
                </motion.article>
              </AnimatePresence>
            </div>
            {next && next.id !== open.id && (
              <button type="button" className="xp-next" onClick={() => openRole(next.id, false)}>
                <span>next →</span>
                {next.title}
                {next.course && ` (${next.course})`}
              </button>
            )}
            <p className="xp-term" aria-hidden="true">
              <span className="xp-term-line">
                <span className="xp-term-prompt">$</span> {command}
                {!peekTab && !peekRole && <span className="xp-term-cursor" />}
              </span>
              <span className="xp-term-hint">{hint}</span>
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
