"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { lanes } from "@/data/lanes";
import { site } from "@/data/site";
import { visibleProjects } from "@/lib/projects";
import { skillGroups } from "@/data/skills";
import { useUI } from "@/components/providers/UIProvider";

interface Action {
  id: string;
  group: string;
  label: string;
  hint?: string;
  lane?: string;
  run: () => void;
}

export function CommandPalette() {
  const ui = useUI();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const goSection = (id: string) => {
    ui.setRecruiterMode(false);
    if (pathname !== "/") {
      router.push(`/#${id}`);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const actions = useMemo<Action[]>(() => {
    const sections: Action[] = [
      { id: "s-top", group: "Sections", label: "Top", run: () => goSection("main") },
      { id: "s-exp", group: "Sections", label: "Experience", run: () => goSection("experience") },
      { id: "s-skills", group: "Sections", label: "Skills", run: () => goSection("skills") },
      { id: "s-projects", group: "Sections", label: "Projects", run: () => goSection("projects") },
      { id: "s-writing", group: "Sections", label: "Writing & Research", run: () => goSection("writing") },
      { id: "s-beyond", group: "Sections", label: "Beyond Code", run: () => goSection("beyond") },
      { id: "s-contact", group: "Sections", label: "Contact", run: () => goSection("contact") },
    ];
    const commands: Action[] = [
      {
        id: "c-email",
        group: "Commands",
        label: "Copy email",
        hint: site.email,
        run: async () => {
          try {
            await navigator.clipboard.writeText(site.email);
            ui.toast("Email copied");
          } catch {
            ui.toast(site.email);
          }
        },
      },
      { id: "c-resume-page", group: "Commands", label: "Resume page", hint: "/resume", run: () => router.push("/resume") },
      { id: "c-resume", group: "Commands", label: "Download resume", hint: "PDF", run: () => window.open(site.resume, "_blank", "noopener") },
      { id: "c-theme", group: "Commands", label: "Toggle theme", hint: "Night Ops / Blueprint", run: () => ui.toggleTheme() },
      {
        id: "c-30",
        group: "Commands",
        label: ui.recruiterMode ? "Exit 30-second view" : "30-second view",
        run: () => {
          if (pathname !== "/") router.push("/");
          ui.setRecruiterMode(!ui.recruiterMode);
        },
      },
      { id: "c-keys", group: "Commands", label: "Keyboard shortcuts", hint: "?", run: () => ui.setShortcutsOpen(true) },
      { id: "c-github", group: "Commands", label: "Open GitHub", run: () => window.open(site.github, "_blank", "noopener") },
      { id: "c-linkedin", group: "Commands", label: "Open LinkedIn", run: () => window.open(site.linkedin, "_blank", "noopener") },
    ];
    const laneActions: Action[] = lanes.map((l) => ({
      id: `l-${l.id}`,
      group: "Lanes",
      label: l.name,
      lane: l.id,
      run: () => {
        if (pathname !== "/") {
          router.push("/#projects");
          window.setTimeout(() => ui.focusLane(l.id), 350);
        } else {
          ui.focusLane(l.id);
        }
      },
    }));
    const projectActions: Action[] = visibleProjects.map((p) => ({
      id: `p-${p.slug}`,
      group: "Projects",
      label: p.name,
      hint: p.status === "shipped" ? "shipped" : "in progress",
      lane: p.lanes[0],
      run: () => router.push(`/projects/${p.slug}`),
    }));
    const skillActions: Action[] = skillGroups.flatMap((g) =>
      g.skills.map((s) => ({
        id: `k-${s.name}`,
        group: "Skills",
        label: s.name,
        hint: g.title,
        lane: g.lane,
        run: () => {
          if (pathname !== "/") {
            router.push("/#projects");
            window.setTimeout(() => ui.focusSkill(s.name), 350);
          } else {
            ui.focusSkill(s.name);
          }
        },
      })),
    );
    return [...sections, ...commands, ...laneActions, ...projectActions, ...skillActions];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, ui.recruiterMode]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) => `${a.group} ${a.label} ${a.hint ?? ""}`.toLowerCase().includes(q));
  }, [actions, query]);

  useEffect(() => {
    if (ui.paletteOpen) {
      setQuery("");
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [ui.paletteOpen]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!ui.paletteOpen) return null;

  const close = () => ui.setPaletteOpen(false);
  const run = (a: Action) => {
    close();
    a.run();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[active]) run(filtered[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  let lastGroup = "";

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center bg-[rgba(0,0,0,0.45)] p-4 pt-[12vh] backdrop-blur-sm" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="card w-full max-w-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={onKey}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <span className="font-mono text-sm text-accent" aria-hidden="true">
            {">"}
          </span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a section, project, lane or skill. Or copy email, open the resume, toggle theme."
            aria-label="Search commands"
            aria-activedescendant={filtered[active] ? `cmd-${filtered[active].id}` : undefined}
            aria-controls="cmd-list"
            role="combobox"
            aria-expanded="true"
            aria-autocomplete="list"
            className="h-12 w-full bg-transparent font-mono text-sm outline-none placeholder:text-muted"
          />
          <kbd className="hidden rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted sm:block">esc</kbd>
        </div>
        <ul ref={listRef} id="cmd-list" role="listbox" className="max-h-[50vh] overflow-y-auto py-2">
          {filtered.length === 0 && <li className="px-4 py-6 text-center font-mono text-sm text-muted">No matches.</li>}
          {filtered.map((a, i) => {
            const showGroup = a.group !== lastGroup;
            lastGroup = a.group;
            return (
              <li key={a.id} role="presentation">
                {showGroup && <div className="section-label px-4 pb-1 pt-2">{a.group}</div>}
                <button
                  type="button"
                  id={`cmd-${a.id}`}
                  role="option"
                  aria-selected={i === active}
                  data-index={i}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => run(a)}
                  data-lane={a.lane}
                  className={`flex w-full items-center gap-3 px-4 py-2 text-left text-sm ${i === active ? "bg-surface-hover text-fg" : "text-fg"}`}
                  style={i === active ? { background: "var(--surface-hover)" } : undefined}
                >
                  {a.lane ? (
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: "var(--lane)" }} aria-hidden="true" />
                  ) : (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-muted/40" aria-hidden="true" />
                  )}
                  <span className="flex-1 truncate">{a.label}</span>
                  {a.hint && <span className="font-mono text-xs text-muted">{a.hint}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
