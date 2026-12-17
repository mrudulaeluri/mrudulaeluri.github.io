"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { lanes, laneById, type LaneId } from "@/data/lanes";
import { experience, type Role } from "@/data/experience";
import type { Project } from "@/data/projects";
import { site } from "@/data/site";
import { skillGroups } from "@/data/skills";
import { laneCounts, projectsForLane, projectsUsingSkill, visibleProjects } from "@/lib/projects";
import { useUI } from "@/components/providers/UIProvider";

type Kind = "section" | "command" | "lane" | "project" | "skill" | "role";

interface Item {
  id: string;
  kind: Kind;
  label: string;
  /** Short note on the right of the row. */
  hint?: string;
  /** Lane whose color the row's marker takes. */
  lane?: string;
  /** One line for the preview. */
  detail?: string;
  /** Listed when nothing has been typed yet. */
  starter?: boolean;
  /** Shift + Enter, when it does something other than Enter. */
  alt?: () => void;
  run: () => void;
  /** Extra words that find the row but are not shown in it, such as a role's employer. */
  also?: string;
  project?: Project;
  role?: Role;
  /** Projects listed in the preview of a lane or a skill. */
  projects?: Project[];
}

const groupTitle: Record<Kind, string> = {
  role: "Experience",
  project: "Projects",
  lane: "Lanes",
  skill: "Skills",
  section: "Sections",
  command: "Commands",
};

/** Group order once something is typed. Before that only sections and commands show. */
const typedOrder: Kind[] = ["role", "project", "lane", "skill", "section", "command"];
const starterOrder: Kind[] = ["section", "command"];

const COPIED_MS = 1400;

/** The label with the typed letters marked. Matching ignores case. */
function Marked({ text, q }: { text: string; q: string }) {
  const at = q ? text.toLowerCase().indexOf(q) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  );
}

const Enter = () => <span aria-hidden="true">↵</span>;

/**
 * Site search. A list on the left and a preview of the selected row on the right. Arrow
 * keys and typing move the selection, and only the selection changes the preview, so
 * moving the mouse across the list never makes it flicker.
 */
export function CommandPalette() {
  const ui = useUI();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const copyTimer = useRef<number | null>(null);
  const open = ui.paletteOpen;

  const items = useMemo<Item[]>(() => {
    const onHome = pathname === "/";
    const goSection = (id: string) => {
      if (!onHome) {
        ui.setRecruiterMode(false);
        router.push(`/#${id}`);
        return;
      }
      ui.goToSection(id);
    };
    /** Runs something that needs the Projects section, from any page. */
    const inProjects = (fn: () => void) => {
      if (onHome) return fn();
      router.push("/#projects");
      window.setTimeout(fn, 350);
    };
    const section = (id: string, target: string, label: string, detail: string): Item => ({
      id: `s-${id}`,
      kind: "section",
      label,
      detail,
      starter: true,
      run: () => goSection(target),
    });
    const sections: Item[] = [
      section("top", "main", "Top", "Back to the top of the page."),
      section("experience", "experience", "Experience", "Engineering and teaching roles, with what I built in each."),
      section("skills", "skills", "Skills", "Ten groups of skills. Each one links to the projects and roles that used it."),
      section("projects", "projects", "Projects", "Top projects first, then nine lanes. Pick a lane to jump straight into it."),
      section("beyond", "beyond", "Beyond the Code", "Hackathons, community work and awards."),
      section("contact", "contact", "Contact", "Email, LinkedIn, GitHub and the resume."),
    ];
    const commands: Item[] = [
      {
        id: "c-email",
        kind: "command",
        label: "Copy email",
        detail: `Copies ${site.email} to the clipboard.`,
        starter: true,
        run: () => {},
      },
      { id: "c-resume-page", kind: "command", label: "Resume page", detail: "Opens the resume as a page on this site.", starter: true, run: () => router.push("/resume") },
      { id: "c-resume", kind: "command", label: "Download resume", detail: `Saves the resume PDF as ${site.resumeFile}.`,
        starter: true,
        run: () => {
          // A link with a download name, so the file is saved under that name, not opened.
          const link = document.createElement("a");
          link.href = site.resume;
          link.download = site.resumeFile;
          document.body.appendChild(link);
          link.click();
          link.remove();
        },
      },
      { id: "c-theme", kind: "command", label: "Toggle theme", detail: "Switches between Night Ops and Blueprint.", run: () => ui.toggleTheme() },
      {
        id: "c-30",
        kind: "command",
        label: ui.recruiterMode ? "Exit 30-second view" : "30-second view",
        detail: "The whole site as a one-page summary.",
        run: () => {
          if (!onHome) router.push("/");
          ui.setRecruiterMode(!ui.recruiterMode);
        },
      },
      { id: "c-keys", kind: "command", label: "Keyboard shortcuts", detail: "Lists every shortcut on the site.", run: () => ui.setShortcutsOpen(true) },
      { id: "c-github", kind: "command", label: "Open GitHub", detail: "Opens my GitHub profile in a new tab.", run: () => window.open(site.github, "_blank", "noopener") },
      { id: "c-linkedin", kind: "command", label: "Open LinkedIn", detail: "Opens my LinkedIn profile in a new tab.", run: () => window.open(site.linkedin, "_blank", "noopener") },
    ];
    const laneItems: Item[] = lanes.map((l) => ({
      id: `l-${l.id}`,
      kind: "lane",
      label: l.name,
      hint: String(laneCounts[l.id]),
      lane: l.id,
      detail: l.blurb,
      projects: projectsForLane(l.id),
      run: () => inProjects(() => ui.focusLane(l.id)),
    }));
    const projectItems: Item[] = visibleProjects.map((p) => ({
      id: `p-${p.slug}`,
      kind: "project",
      label: p.name,
      lane: p.lanes[0],
      project: p,
      run: () => router.push(`/projects/${p.slug}`),
      alt: () => inProjects(() => ui.focusLane(p.lanes[0])),
    }));
    // Only skills that a project uses: choosing one filters the projects.
    const skillItems: Item[] = skillGroups.flatMap((g) =>
      g.skills
        .filter((s) => projectsUsingSkill(s).length > 0)
        .map((s) => ({
          id: `k-${s.name}`,
          kind: "skill" as const,
          label: s.name,
          hint: g.title,
          lane: g.lane ?? "accent",
          projects: projectsUsingSkill(s),
          run: () => inProjects(() => ui.focusSkill(s.name)),
        })),
    );
    const roleItems: Item[] = experience.map((r) => ({
      id: `r-${r.id}`,
      kind: "role",
      label: r.course ? `${r.title} (${r.course})` : r.title,
      hint: r.orgShort ?? r.org,
      also: `${r.org} ${r.orgShort ?? ""}`,
      lane: r.category === "engineering" ? "ai" : "dataeng",
      role: r,
      run: () => {
        if (onHome) return ui.focusRole(r.id);
        router.push("/#experience");
        window.setTimeout(() => ui.focusRole(r.id), 350);
      },
    }));
    return [...sections, ...commands, ...roleItems, ...laneItems, ...projectItems, ...skillItems];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, ui.recruiterMode]);

  const q = query.trim().toLowerCase();

  /** The rows in the order they are listed, so the selection index walks them top to bottom. */
  const rows = useMemo(() => {
    const order = q ? typedOrder : starterOrder;
    const pool = q ? items.filter((a) => `${a.label} ${a.also ?? ""}`.toLowerCase().includes(q)) : items.filter((a) => a.starter);
    return order.flatMap((kind) => pool.filter((a) => a.kind === kind));
  }, [items, q]);

  const close = () => ui.setPaletteOpen(false);

  // Opening: remember what had focus, start clean and put the cursor in the box.
  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setQuery("");
    setActive(0);
    setCopied(false);
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      cancelAnimationFrame(raf);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      // Closing: hand focus back, unless the action already moved it somewhere.
      const back = opener.current;
      window.setTimeout(() => {
        // Without preventScroll the browser scrolls to the focused button, which cuts short
        // the smooth scroll that a section jump has just started.
        if (back?.isConnected && (document.activeElement === document.body || !document.activeElement)) back.focus({ preventScroll: true });
      }, 0);
    };
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [q]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!open) return null;

  const run = (a: Item, alt = false) => {
    if (a.id === "c-email") {
      // The row confirms the copy, then the box closes by itself.
      navigator.clipboard?.writeText(site.email).catch(() => {});
      setActive(rows.indexOf(a));
      setCopied(true);
      copyTimer.current = window.setTimeout(close, COPIED_MS);
      return;
    }
    close();
    if (alt && a.alt) a.alt();
    else a.run();
  };

  const jump = (id: string) => {
    const a = items.find((x) => x.id === id);
    if (a) run(a);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(rows.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" && document.activeElement === inputRef.current) {
      e.preventDefault();
      if (rows[active]) run(rows[active], e.shiftKey);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      // Keep Tab inside the box. The rows are skipped: the arrow keys move through those.
      const stops = [...(boxRef.current?.querySelectorAll<HTMLElement>("input, .sp-preview button, .sp-none button, .sp-cancel") ?? [])].filter(
        (el) => el.offsetParent !== null,
      );
      if (stops.length === 0) return;
      const at = stops.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      stops[(at + (e.shiftKey ? -1 : 1) + stops.length) % stops.length].focus();
    }
  };

  const selected = rows[active];
  const quick = (
    <div className="sp-quick">
      <button type="button" onClick={() => jump("s-projects")}>
        Projects
      </button>
      <button type="button" onClick={() => jump("s-skills")}>
        Skills
      </button>
      <button type="button" onClick={() => jump("c-email")}>
        Copy email
      </button>
    </div>
  );

  let lastKind: Kind | null = null;

  return (
    <div className="sp-overlay" onClick={close}>
      <div ref={boxRef} role="dialog" aria-modal="true" aria-label="Search the site" className="sp-box" onClick={(e) => e.stopPropagation()} onKeyDown={onKey}>
        <div className="sp-input">
          <label className="sp-field">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jump to a section, project, lane or skill"
              aria-label="Search the site"
              aria-activedescendant={selected ? `sp-${selected.id}` : undefined}
              aria-controls="sp-list"
              role="combobox"
              aria-expanded="true"
              aria-autocomplete="list"
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <kbd className="sp-esc">esc</kbd>
          <button type="button" className="sp-cancel" onClick={close}>
            Cancel
          </button>
        </div>

        <div className="sp-body">
          {rows.length === 0 ? (
            <div className="sp-none">
              <h2>Nothing for &quot;{query.trim()}&quot;</h2>
              <p>Check the spelling or try a lane name.</p>
              {quick}
            </div>
          ) : (
            <div ref={listRef} id="sp-list" role="listbox" aria-label="Results" className="sp-list">
              {rows.map((a, i) => {
                const head = a.kind !== lastKind;
                lastKind = a.kind;
                const count = rows.filter((x) => x.kind === a.kind).length;
                const done = copied && a.id === "c-email";
                return (
                  <div key={a.id} role="presentation">
                    {head && (
                      <p className="sp-group">
                        {groupTitle[a.kind]}
                        {q && ` · ${count}`}
                      </p>
                    )}
                    {/* On phones the lanes sit under the sections as one swipe row. */}
                    {head && !q && a.kind === "command" && (
                      <div className="sp-lanechips">
                        <p className="sp-group">Lanes</p>
                        <div>
                          {lanes.map((l) => (
                            <button key={l.id} type="button" data-lane={l.id} tabIndex={-1} onClick={() => jump(`l-${l.id}`)}>
                              <i aria-hidden="true" />
                              {l.name}
                            </button>
                          ))}
                        </div>
                        <p className="sp-group">Commands</p>
                      </div>
                    )}
                    <button
                      type="button"
                      id={`sp-${a.id}`}
                      role="option"
                      aria-selected={i === active}
                      data-index={i}
                      data-lane={a.lane}
                      tabIndex={-1}
                      className="sp-row"
                      onClick={() => run(a)}
                    >
                      <i aria-hidden="true" />
                      <span className="sp-row-label">{done ? `Copied ${site.email}` : <Marked text={a.label} q={q} />}</span>
                      {done ? <span className="sp-row-hint">✓</span> : a.hint && <span className="sp-row-hint">{a.hint}</span>}
                      <span className="sp-row-enter">
                        <Enter />
                      </span>
                    </button>
                    {/* Phones have no preview pane, so the selected project opens in place. */}
                    {i === active && q && a.project && (
                      <div className="sp-inline" data-lane={a.lane}>
                        <p>{a.project.hook}</p>
                        <Metrics p={a.project} limit={2} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="sp-preview" data-lane={selected?.lane ?? "accent"}>
            {selected ? (
              <Preview key={selected.id} a={selected} onLane={(id) => jump(`l-${id}`)} onProject={(slug) => jump(`p-${slug}`)} />
            ) : (
              <div className="sp-pane">
                <p className="sp-kicker">No match</p>
                <p className="sp-pitch">Try one of these instead.</p>
                {quick}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Metrics({ p, limit }: { p: Project; limit: number }) {
  const shown = p.metrics.slice(0, limit);
  if (shown.length === 0) return null;
  return (
    <dl className="sp-metrics" data-cols={shown.length}>
      {shown.map((m) => (
        <div key={m.label}>
          <dt>{m.value}</dt>
          <dd>{m.label}</dd>
        </div>
      ))}
    </dl>
  );
}

function Keys({ children }: { children: ReactNode }) {
  return <p className="sp-keys">{children}</p>;
}

function ProjectList({ list, onProject }: { list: Project[]; onProject: (slug: string) => void }) {
  return (
    <ul className="sp-plist">
      {list.map((p) => (
        <li key={p.slug}>
          <button type="button" data-lane={p.lanes[0]} onClick={() => onProject(p.slug)}>
            <i aria-hidden="true" />
            <span>{p.name}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** The right-hand pane: what the selected row is, and what Enter will do. */
function Preview({ a, onLane, onProject }: { a: Item; onLane: (id: LaneId) => void; onProject: (slug: string) => void }) {
  if (a.kind === "project" && a.project) {
    const p = a.project;
    return (
      <div className="sp-pane">
        <p className="sp-kicker">
          <i aria-hidden="true" />
          Project · {laneById[p.lanes[0]].name}
        </p>
        <h2 className="sp-title sp-title-project">{p.name}</h2>
        <p className="sp-pitch">{p.hook}</p>
        <Metrics p={p} limit={3} />
        {p.stack.length > 0 && (
          <ul className="sp-stack" aria-label="Tech stack">
            {p.stack.slice(0, 7).map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        )}
        <Keys>
          <kbd>↵</kbd> open case study <kbd>⇧</kbd>
          <kbd>↵</kbd> show the card
        </Keys>
      </div>
    );
  }
  if (a.kind === "role" && a.role) {
    const r = a.role;
    return (
      <div className="sp-pane">
        <p className="sp-kicker">
          <i aria-hidden="true" />
          Experience · {r.org}
        </p>
        <h2 className="sp-title sp-title-project">{a.label}</h2>
        <p className="sp-pitch">
          {r.start} to {r.end} · {r.location}
        </p>
        {r.metrics && r.metrics.length > 0 && (
          <dl className="sp-metrics" data-cols={Math.min(3, r.metrics.length)}>
            {r.metrics.slice(0, 3).map((m) => (
              <div key={m.label}>
                <dt>{m.value}</dt>
                <dd>{m.label}</dd>
              </div>
            ))}
          </dl>
        )}
        <ul className="sp-stack" aria-label="Tech used">
          {r.tech.slice(0, 8).map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <Keys>
          <kbd>↵</kbd> open the role
        </Keys>
      </div>
    );
  }
  if (a.kind === "lane") {
    return (
      <div className="sp-pane">
        <p className="sp-kicker">
          <i aria-hidden="true" />
          Lane · {a.projects?.length ?? 0} projects
        </p>
        <h2 className="sp-title">{a.label}</h2>
        <p className="sp-pitch">{a.detail}</p>
        <ProjectList list={a.projects ?? []} onProject={onProject} />
        <Keys>
          <kbd>↵</kbd> open the lane <kbd>tab</kbd> pick a project
        </Keys>
      </div>
    );
  }
  if (a.kind === "skill") {
    const n = a.projects?.length ?? 0;
    return (
      <div className="sp-pane">
        <p className="sp-kicker">
          <i aria-hidden="true" />
          Skill · {a.hint}
        </p>
        <h2 className="sp-title">{a.label}</h2>
        <p className="sp-pitch">
          Used in {n} {n === 1 ? "project" : "projects"}.
        </p>
        <ProjectList list={a.projects ?? []} onProject={onProject} />
        <Keys>
          <kbd>↵</kbd> show these projects <kbd>tab</kbd> pick a project
        </Keys>
      </div>
    );
  }
  if (a.kind === "section") {
    const lanesHere = a.id === "s-projects";
    return (
      <div className="sp-pane">
        <p className="sp-kicker">Section</p>
        <h2 className="sp-title">{a.label}</h2>
        <p className="sp-pitch">{a.detail}</p>
        {lanesHere && (
          <ul className="sp-lanes">
            {lanes.map((l) => (
              <li key={l.id}>
                <button type="button" data-lane={l.id} onClick={() => onLane(l.id)}>
                  <i aria-hidden="true" />
                  <span>{l.name}</span>
                  <small>{laneCounts[l.id]}</small>
                </button>
              </li>
            ))}
          </ul>
        )}
        <Keys>
          <kbd>↵</kbd> jump to section
          {lanesHere && (
            <>
              {" "}
              <kbd>tab</kbd> pick a lane
            </>
          )}
        </Keys>
      </div>
    );
  }
  return (
    <div className="sp-pane">
      <p className="sp-kicker">Command</p>
      <h2 className="sp-title">{a.label}</h2>
      <p className="sp-pitch">{a.detail}</p>
      <Keys>
        <kbd>↵</kbd> run
      </Keys>
    </div>
  );
}
