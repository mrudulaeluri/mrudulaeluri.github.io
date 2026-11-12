export type Theme = "dark" | "light";

export const THEME_KEY = "me-theme";

/** Runs before first paint so the correct theme is applied without a flash. */
export const themeInitScript = `(function(){try{var q=new URLSearchParams(location.search).get("theme");var s=localStorage.getItem("${THEME_KEY}");var d=window.matchMedia("(prefers-color-scheme: dark)").matches;var t=(q==="light"||q==="dark")?q:(s==="light"||s==="dark")?s:(d?"dark":"light");document.documentElement.setAttribute("data-theme",t);document.documentElement.style.colorScheme=t;}catch(e){document.documentElement.setAttribute("data-theme","dark");}})();`;

export function readTheme(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

export function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.style.colorScheme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* storage unavailable */
  }
}

/** Canvas palettes for each theme. Kept in sync with globals.css. */
export const palettes = {
  dark: {
    bg: "#070b16",
    surface: "#0d1527",
    line: "rgba(148, 163, 184, 0.18)",
    grid: "rgba(34, 211, 238, 0.07)",
    text: "#e6edf7",
    muted: "#8b9bb4",
    accent: "#22d3ee",
    good: "#4ade80",
    bad: "#fb7185",
    warn: "#fbbf24",
    glow: true,
  },
  light: {
    bg: "#f5f2ea",
    surface: "#fbf9f4",
    line: "rgba(30, 58, 138, 0.28)",
    grid: "rgba(30, 58, 138, 0.14)",
    text: "#15213a",
    muted: "#4b5873",
    accent: "#1d4ed8",
    good: "#166534",
    bad: "#be123c",
    warn: "#854d0e",
    glow: false,
  },
} as const;

export type Palette = (typeof palettes)[Theme];
