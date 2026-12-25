"use client";

import type { DemoProps } from "@/registry/define";
import { HeroProduct } from "./hero-product";
import type meta from "./meta";

const notes = [
  {
    id: "rye",
    title: "The rye is slow tonight.",
    author: "Odile",
    time: "23:05",
    body: "Kitchen’s at 61°F. Give it till six before it goes in.",
  },
  {
    id: "boxes",
    title: "Out of small boxes.",
    author: "Odile",
    time: "22:30",
    body: "Used the big ones with paper in them. Marcus, can you order?",
  },
  {
    id: "van",
    title: "Somebody left the van unlocked.",
    author: "Odile",
    time: "21:50",
    body: "Locked it. Keys are on the hook.",
    replies: [{ author: "Marcus", time: "22:02", body: "Me. Sorry." }],
    seen: true,
  },
  {
    id: "school",
    title: "The school wants 40 rolls, not 30.",
    author: "Odile",
    time: "21:15",
    body: "They rang at nine. It’s on the board.",
  },
];

export default function Demo({
  openNote,
  seen,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <HeroProduct
      {...props}
      // Starts over when one of the options changes.
      key={`${openNote} ${seen}`}
      className="w-full"
      title="Freezer two is acting up again."
      note={{
        author: "Odile",
        time: "23:40",
        body: "It’s at 26°F and climbing. Moved the dough to one. Reyes is coming at seven.",
        replies: [
          { author: "Reyes", time: "23:52", body: "Keep it shut till then." },
        ],
        seen,
      }}
      notes={notes.map((note, index) =>
        index === openNote - 2 ? { ...note, seen: seen || note.seen } : note,
      )}
      defaultOpen={openNote - 1}
      listLabel="Tonight’s notes"
      seenBy={{ name: "Marcus", time: "05:55" }}
      description="Leftnote is where the night shift writes it down and the morning reads it first."
      actions={[{ label: "Start a free month", href: "/start" }]}
    />
  );
}
