"use client";

import { useState } from "react";
import { ThemeToggle } from "@/library/theme-toggle/theme-toggle";
import { FooterSimple } from "./footer-simple";

export function SiteFooter() {
  const [dark, setDark] = useState(false);

  return (
    <FooterSimple
      logo="Leftnote"
      links={[
        { label: "Pricing", href: "/pricing" },
        { label: "Help", href: "/help" },
      ]}
      line={
        dark
          ? "First one in, get the light."
          : "Last one out, turn off the light."
      }
      themeToggle={
        <ThemeToggle
          dark={dark}
          onDarkChange={(dark) => {
            setDark(dark);
            document.documentElement.classList.toggle("dark", dark);
          }}
        />
      }
      legal="© 2027"
    />
  );
}
