"use client";

import dynamic from "next/dynamic";
import { Hotkeys } from "./Hotkeys";

const CommandPalette = dynamic(() => import("./CommandPalette").then((m) => m.CommandPalette), { ssr: false });
const ShortcutsOverlay = dynamic(() => import("./ShortcutsOverlay").then((m) => m.ShortcutsOverlay), { ssr: false });
const Celebration = dynamic(() => import("./Celebration").then((m) => m.Celebration), { ssr: false });

/** Everything that is not strictly necessary but makes the site fun to use. */
export function Delight() {
  return (
    <>
      <Hotkeys />
      <CommandPalette />
      <ShortcutsOverlay />
      <Celebration />
    </>
  );
}
