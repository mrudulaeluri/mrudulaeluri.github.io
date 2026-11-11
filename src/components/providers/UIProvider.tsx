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

export type LaneFilter = LaneId | "all";

interface UIState {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  /** Increments every time the theme changes after mount, used to replay the grid redraw. */
  themeTick: number;
  recruiterMode: boolean;
  setRecruiterMode: (v: boolean) => void;
  paletteOpen: boolean;
  setPaletteOpen: (v: boolean) => void;
  shortcutsOpen: boolean;
  setShortcutsOpen: (v: boolean) => void;
  lane: LaneFilter;
  setLane: (l: LaneFilter) => void;
  /** Sets the Project Lab filter and scrolls to it. */
  focusLane: (l: LaneFilter) => void;
  toast: (message: string) => void;
  toastMessage: string | null;
  celebrate: () => void;
  celebrateTick: number;
}

const UIContext = createContext<UIState | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [themeTick, setThemeTick] = useState(0);
  const [recruiterMode, setRecruiterMode] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [lane, setLane] = useState<LaneFilter>("all");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [celebrateTick, setCelebrateTick] = useState(0);
  const toastTimer = useRef<number | null>(null);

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

  const focusLane = useCallback((l: LaneFilter) => {
    setLane(l);
    setRecruiterMode(false);
    requestAnimationFrame(() => {
      document.getElementById("lab")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  const celebrate = useCallback(() => setCelebrateTick((n) => n + 1), []);

  const value = useMemo<UIState>(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      themeTick,
      recruiterMode,
      setRecruiterMode,
      paletteOpen,
      setPaletteOpen,
      shortcutsOpen,
      setShortcutsOpen,
      lane,
      setLane,
      focusLane,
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
      paletteOpen,
      shortcutsOpen,
      lane,
      focusLane,
      toast,
      toastMessage,
      celebrate,
      celebrateTick,
    ],
  );

  return (
    <UIContext.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </UIContext.Provider>
  );
}

export function useUI(): UIState {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside UIProvider");
  return ctx;
}
