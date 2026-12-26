"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import { InboxList, type InboxItem } from "./inbox-list";
import type meta from "./meta";

const night = "2027-06-13T";

const notes: InboxItem[] = [
  {
    id: "n318",
    title: "Freezer two is acting up again.",
    text: "It’s at 26°F and climbing. Moved the dough to one. Reyes is coming at seven.",
    time: "23:40",
    detail: "Odile, for Reyes. Two answers.",
    isLead: true,
  },
  {
    id: "n317",
    title: "The rye is slow tonight.",
    text: "Kitchen’s at 61°F. Give it till six before it goes in.",
    time: "23:05",
    detail: "Odile, for you",
  },
  {
    id: "n316",
    title: "Out of small boxes.",
    text: "Used the big ones with paper in them. Marcus, can you order?",
    time: "22:30",
    detail: "Odile, for you",
  },
  {
    id: "n315",
    title: "The good knives are locked in the office.",
    time: "22:05",
    detail: "Odile. You read it at 22:20.",
    isRead: true,
  },
  {
    id: "n314",
    title: "The school wants 40 rolls, not 30.",
    text: "They rang at nine. It’s on the board.",
    time: "21:15",
    detail: "Tomas, for you",
  },
];

const actionClass = "h-9 pointer-coarse:h-11";

export default function Demo({
  lead,
  fails,
  loading,
  follow,
  ...props
}: DemoProps<typeof meta>) {
  const [readAt, setReadAt] = useState<Record<string, string>>({});

  return (
    <InboxList
      {...props}
      keys
      key={String(fails)}
      label="From the night"
      state={loading ? "loading" : "ready"}
      items={
        loading
          ? []
          : notes.map((note) => ({
              ...note,
              dateTime: night + note.time,
              href: `#${note.id}`,
              isLead: Boolean(lead) && note.isLead,
              detail: readAt[note.id] ?? note.detail,
              follow:
                follow && note.isLead
                  ? {
                      time: "02:15",
                      dateTime: "2027-06-14T02:15",
                      text: "Odile: 28°F now. The dough is fine in one.",
                    }
                  : undefined,
              firstAction: lead && note.isLead && (
                <Button size="sm" className={actionClass}>
                  Ring Reyes
                </Button>
              ),
              actions: lead && note.isLead && (
                <Button size="sm" variant="ghost" className={actionClass}>
                  Open
                </Button>
              ),
            }))
      }
      onRead={async (id) => {
        await new Promise((done) => setTimeout(done, 500));
        if (fails) throw new Error("No connection");
        setReadAt((all) => ({ ...all, [id]: "You read it at 05:56." }));
      }}
      allReadText="That’s all of it."
    />
  );
}
