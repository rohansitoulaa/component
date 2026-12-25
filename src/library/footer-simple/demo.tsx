"use client";

import { useSyncExternalStore } from "react";
import { ThemeToggle } from "@/library/theme-toggle/theme-toggle";
import type { DemoProps } from "@/registry/define";
import { FooterSimple } from "./footer-simple";
import type meta from "./meta";

function onModeChange(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-mode"],
  });
  return () => observer.disconnect();
}

export default function Demo({
  switch: hasSwitch,
  ...props
}: DemoProps<typeof meta>) {
  const dark = useSyncExternalStore(
    onModeChange,
    () => document.documentElement.dataset.mode === "dark",
    () => false,
  );

  return (
    <FooterSimple
      {...props}
      className="w-full"
      logo="Leftnote"
      links={[
        { label: "Pricing", href: "/pricing" },
        { label: "Help", href: "/help" },
        { label: "Privacy", href: "/privacy" },
        { label: "Terms", href: "/terms" },
      ]}
      line={
        dark
          ? "First one in, get the light."
          : "Last one out, turn off the light."
      }
      themeToggle={
        hasSwitch && (
          <ThemeToggle
            dark={dark}
            onDarkChange={(dark) => {
              document.documentElement.dataset.mode = dark ? "dark" : "light";
            }}
            className="size-11"
          />
        )
      }
      legal="© 2027"
    />
  );
}
