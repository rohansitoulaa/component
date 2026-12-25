"use client";

import type { DemoProps } from "@/registry/define";
import { HeaderFloating } from "./header-floating";
import type meta from "./meta";

const parts = [
  {
    id: "night",
    label: "The night",
    notes: [
      ["23:40", "Freezer two is acting up again."],
      ["01:15", "Still climbing. Taped the door shut."],
      ["03:30", "Rye’s in. Smells right this time."],
    ],
  },
  {
    id: "morning",
    label: "The morning",
    notes: [
      ["05:55", "Read it on the bus. Reyes comes at seven."],
      ["07:20", "It was the fan. New one’s in."],
      ["08:05", "Freezer two is back at 0°F."],
    ],
  },
  {
    id: "pricing",
    label: "Pricing",
    notes: [
      ["$19", "One place, everyone on every shift."],
      ["$49", "Two to five places."],
      ["$9", "Each, from six places up."],
    ],
  },
  {
    id: "help",
    label: "Help",
    notes: [
      ["21:00", "Odile picks up until six."],
      ["06:00", "Marcus picks up until two."],
    ],
  },
];

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <div className="w-full">
      <HeaderFloating
        {...props}
        logo="Leftnote"
        sections={parts.map(({ id, label }) => ({ id, label }))}
        action={{ label: "Start a free month", href: "/start" }}
      />
      {parts.map(({ id, label, notes }) => (
        <section
          key={id}
          id={id}
          className="px-4 py-12 odd:bg-muted md:px-8 md:py-16 xl:px-20 xl:py-20"
        >
          <div className="mx-auto min-h-96 max-w-7xl">
            <h2 className="text-3xl font-semibold tracking-[-0.02em] md:text-4xl xl:text-5xl">
              {label}
            </h2>
            <ul className="mt-8 space-y-6 md:mt-10 xl:mt-12">
              {notes.map(([when, note]) => (
                <li
                  key={when}
                  className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4 text-lg lg:grid-cols-12 lg:gap-x-6 xl:gap-x-8 xl:text-xl"
                >
                  <span className="text-muted-foreground tabular-nums lg:col-span-4">
                    {when}
                  </span>
                  <span className="lg:col-span-8">{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
    </div>
  );
}
