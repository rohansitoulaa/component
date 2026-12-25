"use client";

import { ThemeToggle } from "@/library/theme-toggle/theme-toggle";
import { showInBrowser, type Mode } from "./mode";
import { useMode } from "./use-mode";

function setMode(mode: Mode) {
  document.documentElement.dataset.mode = mode;
  showInBrowser(mode);
  try {
    localStorage.setItem("mode", mode);
  } catch {
    // Storage is blocked: the choice lasts until the page is reloaded.
  }
}

export function ModeToggle() {
  const mode = useMode();
  return (
    <ThemeToggle
      duration={300}
      className="pointer-coarse:size-11"
      dark={mode === "dark"}
      onDarkChange={(dark) => setMode(dark ? "dark" : "light")}
    />
  );
}
