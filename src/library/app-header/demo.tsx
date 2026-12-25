"use client";

import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import { AppHeader } from "./app-header";
import type meta from "./meta";

const log = [
  ["23:40", "26°F and climbing. Moved the dough to one.", "Odile"],
  ["23:52", "Keep it shut till I’m there.", "Reyes"],
  ["02:15", "28°F. I put a chair in front of the door.", "Odile"],
  ["05:55", "Read it. The chair stays.", "Marcus"],
  ["07:10", "It’s the door seal again. New one is on the van.", "Reyes"],
  ["07:48", "Seal’s in. Give it two hours before you trust it.", "Reyes"],
  ["09:30", "4°F. Dough is back in two.", "Marcus"],
  ["09:34", "Can I have my chair back?", "Odile"],
];

export default function Demo({
  sticky,
  searchItems,
  actions,
  status,
}: DemoProps<typeof meta>) {
  return (
    <main className="min-h-svh bg-background">
      <AppHeader
        sticky={sticky}
        title="Freezer two"
        detail="Third time since October. It was the door seal every time."
        breadcrumbs={[
          { label: "Alder Street", href: "/" },
          { label: "To fix", href: "/fix" },
          { label: "Freezer two", href: "/fix/freezer-two" },
        ]}
        status={
          status &&
          "No connection. You can read what’s here. What you write waits until it’s back."
        }
        searchLabel="Search notes"
        getSearchHref={(query) => `/notes?q=${encodeURIComponent(query)}`}
        getSearchLabel={(query) => `Search all notes for “${query}”`}
        searchItems={
          searchItems
            ? [
                {
                  id: "night",
                  group: "Go to",
                  label: "Last night",
                  href: "/notes",
                },
                { id: "fix", group: "Go to", label: "To fix", href: "/fix" },
                {
                  id: "on",
                  group: "Go to",
                  label: "Who’s on",
                  href: "/people",
                },
                {
                  id: "rye",
                  group: "Notes",
                  label: "The rye is slow tonight",
                  keywords: ["bread", "dough"],
                  href: "/notes/rye",
                },
                {
                  id: "boxes",
                  group: "Notes",
                  label: "Out of small boxes",
                  href: "/notes/boxes",
                },
              ]
            : undefined
        }
        account={{
          name: "Marcus Bell",
          detail: "Mornings at Alder Street",
          items: [
            { label: "My shifts", href: "/me/shifts" },
            { label: "Settings", href: "/settings" },
            { group: [{ label: "Sign out", href: "/sign-out" }] },
          ],
        }}
        actions={
          actions && (
            <>
              <Button variant="outline" className="max-md:h-11">
                Ring Reyes
              </Button>
              <Button className="max-md:h-11">Mark as fixed</Button>
            </>
          )
        }
      />
      <ol className="max-w-3xl px-4 pb-16 md:px-8">
        {log.map(([time, text, who]) => (
          <li
            key={time}
            className="grid grid-cols-[3.5rem_1fr] border-t border-border py-4 md:grid-cols-[5rem_1fr]"
          >
            <time className="text-muted-foreground tabular-nums">{time}</time>
            <div>
              <p className="text-pretty">{text}</p>
              <p className="mt-1 text-sm text-muted-foreground">{who}</p>
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}
