"use client";

import { useSyncExternalStore } from "react";
import { ThemeToggle } from "@/library/theme-toggle/theme-toggle";
import { defaultMode, showInBrowser, type Mode } from "./mode";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-mode"],
  });
  return () => observer.disconnect();
}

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
  const mode = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.mode as Mode,
    () => defaultMode,
  );
  return (
    <ThemeToggle
      duration={300}
      className="pointer-coarse:size-11"
      dark={mode === "dark"}
      onDarkChange={(dark) => setMode(dark ? "dark" : "light")}
    />
  );
}
