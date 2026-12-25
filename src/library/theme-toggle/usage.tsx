"use client";

import { useSyncExternalStore } from "react";
import { ThemeToggle } from "./theme-toggle";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const isDark = () => document.documentElement.classList.contains("dark");

export function HeaderThemeToggle() {
  // Reads the page itself, so it is right on a page that starts out dark.
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  return (
    <ThemeToggle
      dark={dark}
      onDarkChange={(next) =>
        document.documentElement.classList.toggle("dark", next)
      }
    />
  );
}
