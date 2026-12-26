"use client";

import { useLayoutEffect } from "react";
import { getModeScript } from "@/templates/shared/lib/mode-script";

/** Light or dark for a page that the browser draws on its own, as Next does
    with a house that was never there. The script in its head doesn't run. */
export function SetMode({ mode }: { mode: "system" | "light" | "dark" }) {
  useLayoutEffect(() => {
    if (document.documentElement.style.colorScheme) return;
    const script = document.createElement("script");
    script.textContent = getModeScript(mode);
    document.head.append(script);
    script.remove();
  }, [mode]);
  return null;
}
