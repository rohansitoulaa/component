"use client";

import type { DemoProps } from "@/registry/define";
import { AppSidebar, AppSidebarButton } from "./app-sidebar";
import type meta from "./meta";

const icons = {
  notes: "M4 3h9l3 3v11H4zM7 8h6M7 11h6M7 14h3",
  fix: "m11.5 6.5 3-3a4 4 0 0 1-5 5L4 14l2 2 5.5-5.5a4 4 0 0 0 5-5l-3 3z",
  board: "M3 4h14v12H3zM10 4v12M3 10h7",
  people:
    "M7.5 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 17c0-3.5 2.5-5.5 5.5-5.5S13 13.5 13 17M13 3.3a3 3 0 0 1 0 5.4M15 12c2 .7 3 2.5 3 5",
  place: "M3 17V8l7-5 7 5v9M8 17v-5h4v5",
  settings: "M3 6h8M15 6h2M3 14h2M9 14h8M13 4v4M7 12v4",
  help: "M10 17.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15ZM8 8a2 2 0 1 1 3 1.7c-.7.4-1 .8-1 1.8M10 14v.1",
};

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}

const notes = [
  {
    title: "Freezer two is acting up again.",
    text: "It’s at 26°F and climbing. Moved the dough to one. Reyes is coming at seven.",
    who: "Odile, 23:40",
  },
  {
    title: "The rye is slow tonight.",
    text: "Kitchen’s at 61°F. Give it till six before it goes in.",
    who: "Odile, 23:05",
  },
  {
    title: "Out of small boxes.",
    text: "Used the big ones with paper in them. Marcus, can you order?",
    who: "Odile, 22:30",
  },
  {
    title: "The school wants 40 rolls, not 30.",
    text: "They rang at nine. It’s on the board.",
    who: "Odile, 21:15",
  },
];

export default function Demo({
  defaultFolded,
  phoneBar,
  speed,
}: DemoProps<typeof meta>) {
  return (
    <AppSidebar
      // Starts over with the switch.
      key={String(defaultFolded)}
      defaultFolded={defaultFolded}
      // The switch in the panel decides here.
      rememberAs={null}
      phoneBar={phoneBar}
      speed={speed}
      brand={{ name: "Alder Street", href: "/" }}
      groups={[
        {
          items: [
            {
              label: "Last night",
              href: "/notes",
              icon: <Icon name="notes" />,
              count: 4,
              countLabel: "not read",
              current: true,
            },
            {
              label: "To fix",
              href: "/fix",
              icon: <Icon name="fix" />,
              count: 2,
              countLabel: "open",
            },
            { label: "The board", href: "/board", icon: <Icon name="board" /> },
            {
              label: "Who’s on",
              href: "/people",
              icon: <Icon name="people" />,
            },
          ],
        },
        {
          label: "Other kitchens",
          items: [
            {
              label: "Pier Nine",
              href: "/pier-nine",
              icon: <Icon name="place" />,
              count: 1,
              countLabel: "not read",
            },
            {
              label: "Halsey Bakery",
              href: "/halsey",
              icon: <Icon name="place" />,
            },
          ],
        },
      ]}
      endItems={[
        {
          label: "Settings",
          href: "/settings",
          icon: <Icon name="settings" />,
        },
        { label: "Help", href: "/help", icon: <Icon name="help" /> },
      ]}
    >
      <main className="px-4 py-6 md:px-8 md:py-8">
        <div className="flex items-center gap-1">
          {!phoneBar && <AppSidebarButton className="-ms-3" />}
          <h1 className="text-2xl font-semibold tracking-[-0.02em] md:text-3xl">
            Last night
          </h1>
        </div>
        <ul className="mt-4 max-w-2xl divide-y divide-border">
          {notes.map(({ title, text, who }) => (
            <li key={title} className="py-4">
              <h2 className="font-semibold">{title}</h2>
              <p className="mt-1 text-pretty">{text}</p>
              <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                {who}
              </p>
            </li>
          ))}
        </ul>
      </main>
    </AppSidebar>
  );
}
