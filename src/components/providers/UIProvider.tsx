"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "framer-motion";
import type { LaneId } from "@/data/lanes";
import { applyTheme, readTheme, type Theme } from "@/lib/theme";
import { withViewTransition } from "@/lib/viewTransition";

export type LaneFilter = LaneId | "all";

interface UIState {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  /** Increments every time the theme changes after mount, used to replay the grid redraw. */
  themeTick: number;
  recruiterMode: boolean;
  setRecruiterMode: (v: boolean) => void;
  /**
   * Scrolls the home page to a section. If the 30-second view is open, it closes
   * first and the scroll happens once the sections are back on the page.
   */
  goToSection: (id: string) => void;
  /** Returns, once, the section a scroll is waiting on after leaving the 30-second view. */
  takePendingSection: () => string | null;
  paletteOpen: boolean;
  setPaletteOpen: (v: boolean) => void;
  shortcutsOpen: boolean;
  setShortcutsOpen: (v: boolean) => void;
  lane: LaneFilter;
  setLane: (l: LaneFilter) => void;
  /** Sets the Project Lab lane filter and scrolls to it. */
  focusLane: (l: LaneFilter) => void;
  /** Skill name currently filtering the Project Lab, if any. */
  skillFilter: string | null;
  setSkillFilter: (s: string | null) => void;
  /** Sets the skill filter and scrolls to the Project Lab. */
  focusSkill: (s: string) => void;
  /** The role Experience was last asked to open. `tick` changes on every request. */
  roleRequest: { id: string; tick: number } | null;
  /** Opens a role in the Experience explorer and scrolls to it. */
  focusRole: (id: string) => void;
  /** Skill being hovered or focused in the Skills section. */
  skillHighlight: string | null;
  setSkillHighlight: (s: string | null) => void;
  toast: (message: string) => void;
  toastMessage: string | null;
  celebrate: () => void;
  celebrateTick: number;
}

const UIContext = createContext<UIState | null>(null);

/**
 * Scrollspy state lives in its own context. It changes several times during one scroll,
 * and only the nav and the progress bar care, so nothing else should re-render for it.
 */
interface SectionState {
  /** Home page section currently in view. */
  activeSection: string | null;
  setActiveSection: (s: string | null) => void;
  /**
   * Marks a section active because a link was clicked, and holds it there while the page
   * scrolls to it, so the nav highlight goes straight to the target instead of flickering
   * through every section on the way.
   */
  holdSection: (id: string) => void;
  /** The section being scrolled to, if any. Read and cleared by the scrollspy. */
  spyLock: { current: { id: string; until: number } | null };
}

const SectionContext = createContext<SectionState | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [themeTick, setThemeTick] = useState(0);
  const [recruiterMode, setRecruiterMode] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [lane, setLaneState] = useState<LaneFilter>("all");
  const [skillFilter, setSkillFilterState] = useState<string | null>(null);
  const [skillHighlight, setSkillHighlight] = useState<string | null>(null);
  const [roleRequest, setRoleRequest] = useState<{ id: string; tick: number } | null>(null);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [celebrateTick, setCelebrateTick] = useState(0);
  const toastTimer = useRef<number | null>(null);
  const recruiterRef = useRef(false);
  const pendingSection = useRef<string | null>(null);
  recruiterRef.current = recruiterMode;

  const spyLock = useRef<{ id: string; until: number } | null>(null);
  const holdSection = useCallback((id: string) => {
    spyLock.current = { id, until: performance.now() + 2500 };
    setActiveSection(id);
  }, []);
  const sectionValue = useMemo<SectionState>(
    () => ({ activeSection, setActiveSection, holdSection, spyLock }),
    [activeSection, holdSection],
  );

  const goToSection = useCallback((id: string) => {
    holdSection(id);
    if (recruiterRef.current) {
      // The sections are not on the page yet. HomeContent scrolls once they are.
      pendingSection.current = id;
      setRecruiterMode(false);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [holdSection]);

  const takePendingSection = useCallback(() => {
    const id = pendingSection.current;
    pendingSection.current = null;
    return id;
  }, []);

  useEffect(() => {
    setThemeState(readTheme());
  }, []);

  const setTheme = useCallback((t: Theme) => {
    applyTheme(t);
    setThemeState(t);
    setThemeTick((n) => n + 1);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(readTheme() === "dark" ? "light" : "dark");
  }, [setTheme]);

  const toast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMessage(null), 2400);
  }, []);

  const scrollToProjects = () => {
    requestAnimationFrame(() => {
      document.getElementById("projects")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const setLane = useCallback((l: LaneFilter) => {
    withViewTransition(() => {
      setLaneState(l);
      setSkillFilterState(null);
    });
  }, []);

  const setSkillFilter = useCallback((s: string | null) => {
    withViewTransition(() => {
      setSkillFilterState(s);
      if (s) setLaneState("all");
    });
  }, []);

  const focusLane = useCallback((l: LaneFilter) => {
    if (recruiterRef.current) pendingSection.current = "projects";
    withViewTransition(() => {
      setLaneState(l);
      setSkillFilterState(null);
      setRecruiterMode(false);
    });
    scrollToProjects();
  }, []);

  const focusSkill = useCallback((s: string) => {
    if (recruiterRef.current) pendingSection.current = "projects";
    withViewTransition(() => {
      setSkillFilterState(s);
      setLaneState("all");
      setRecruiterMode(false);
    });
    scrollToProjects();
  }, []);

  const focusRole = useCallback(
    (id: string) => {
      setRoleRequest((r) => ({ id, tick: (r?.tick ?? 0) + 1 }));
      goToSection("experience");
    },
    [goToSection],
  );

  const celebrate = useCallback(() => setCelebrateTick((n) => n + 1), []);

  const value = useMemo<UIState>(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      themeTick,
      recruiterMode,
      setRecruiterMode,
      goToSection,
      takePendingSection,
      paletteOpen,
      setPaletteOpen,
      shortcutsOpen,
      setShortcutsOpen,
      lane,
      setLane,
      focusLane,
      skillFilter,
      setSkillFilter,
      focusSkill,
      roleRequest,
      focusRole,
      skillHighlight,
      setSkillHighlight,
      toast,
      toastMessage,
      celebrate,
      celebrateTick,
    }),
    [
      theme,
      setTheme,
      toggleTheme,
      themeTick,
      recruiterMode,
      goToSection,
      takePendingSection,
      paletteOpen,
      shortcutsOpen,
      lane,
      setLane,
      focusLane,
      skillFilter,
      setSkillFilter,
      focusSkill,
      roleRequest,
      focusRole,
      skillHighlight,
      toast,
      toastMessage,
      celebrate,
      celebrateTick,
    ],
  );

  return (
    <UIContext.Provider value={value}>
      <SectionContext.Provider value={sectionValue}>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </SectionContext.Provider>
    </UIContext.Provider>
  );
}

export function useUI(): UIState {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside UIProvider");
  return ctx;
}

export function useActiveSection(): SectionState {
  const ctx = useContext(SectionContext);
  if (!ctx) throw new Error("useActiveSection must be used inside UIProvider");
  return ctx;
}
