"use client";

import { useState, type ReactNode } from "react";
import { TextField } from "@/library/text-field/text-field";
import type { DemoProps } from "@/registry/define";
import { BottomBar } from "./bottom-bar";
import type meta from "./meta";

const draw = (path: string) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={path} />
  </svg>
);

const pages: { label: string; href: string; icon: ReactNode }[] = [
  {
    label: "Last night",
    href: "#night",
    icon: draw("M16.5 12A7 7 0 0 1 8 3.5a7 7 0 1 0 8.5 8.5Z"),
  },
  {
    label: "All notes",
    href: "#notes",
    icon: draw("M4 3h9l3 3v11H4zM7 8h6M7 11h6M7 14h3"),
  },
  {
    label: "Leave a note",
    href: "#new",
    icon: draw("M10 4.5v11M4.5 10h11"),
  },
  {
    label: "To fix",
    href: "#fix",
    icon: draw(
      "m11.5 6.5 3-3a4 4 0 0 1-5 5L4 14l2 2 5.5-5.5a4 4 0 0 0 5-5l-3 3z",
    ),
  },
  {
    label: "Who’s on",
    href: "#people",
    icon: draw(
      "M7.5 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 16.5c0-3 2.4-4.5 5.5-4.5s5.5 1.5 5.5 4.5",
    ),
  },
  {
    label: "The week",
    href: "#week",
    icon: draw("M3 17h14M5.5 14V9M10 14V4M14.5 14V7"),
  },
];

const notes = [
  "Freezer two is acting up again.",
  "The rye is slow tonight.",
  "Out of small boxes.",
  "The good knives are locked in the office.",
  "The school wants 40 rolls, not 30.",
  "The mixer hums on two.",
  "The drain in the back is slow.",
  "We’re low on sesame.",
  "Wash the grey cloths.",
  "The bins went out.",
  "The new salt is coarser.",
  "Somebody left a scarf.",
];

export default function Demo({
  isAction,
  more,
  count,
}: DemoProps<typeof meta>) {
  const [open, setOpen] = useState("#night");
  const items = pages.map((page) => ({
    ...page,
    current: page.href === open,
    ...(page.href === "#night" && { count, countLabel: "not read" }),
    ...(page.href === "#new" && { isAction }),
  }));
  const { label } = pages.find(({ href }) => href === open) ?? pages[0];
  return (
    <main
      className="min-h-svh bg-background text-foreground"
      onClick={(event) => {
        const link = (event.target as Element).closest("a[href^='#']");
        if (!link) return;
        event.preventDefault();
        setOpen(link.getAttribute("href") ?? "");
      }}
    >
      <div className="mx-auto max-w-lg px-4 pt-6 pb-8">
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">{label}</h1>
        <p className="mt-2 text-pretty text-muted-foreground max-md:hidden">
          The bar is for a phone. Make the preview narrow to see it.
        </p>
        <TextField label="Search notes" name="q" className="mt-5" />
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {notes.map((note) => (
            <li key={note} className="py-3.5">
              {note}
            </li>
          ))}
        </ul>
      </div>
      <BottomBar
        items={more ? items.slice(0, 4) : items.slice(0, 5)}
        moreItems={more ? items.slice(4) : []}
      />
    </main>
  );
}
