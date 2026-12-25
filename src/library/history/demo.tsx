"use client";

import type { DemoProps } from "@/registry/define";
import { History, type HistoryEntry } from "./history";
import type meta from "./meta";

const night: HistoryEntry[] = [
  {
    id: "h1",
    day: "Sunday 13 June",
    time: "23:40",
    dateTime: "2027-06-13T23:40",
    who: "Odile",
    text: "26°F and climbing. Moved the dough to one.",
  },
  {
    id: "h2",
    day: "Sunday 13 June",
    time: "23:52",
    dateTime: "2027-06-13T23:52",
    who: "Reyes",
    text: "Keep it shut till I’m there.",
  },
  {
    id: "h3",
    day: "Monday 14 June",
    time: "02:15",
    dateTime: "2027-06-14T02:15",
    who: "Odile",
    text: "28°F. I put a chair in front of the door.",
  },
  {
    id: "h4",
    day: "Monday 14 June",
    time: "05:55",
    dateTime: "2027-06-14T05:55",
    text: "Marcus read it.",
    isSystem: true,
  },
];

const readings = [
  "It’s back at 18°F.",
  "Up to 21°F, with nobody near it.",
  "Pulled it out from the wall. The fan sounds dry.",
  "19°F. Leaving it be.",
  "The bottom shelf is soft again.",
  "Scraped the ice off the seal.",
  "17°F after the ice came off.",
  "Holding.",
  "20°F. The door was open for the delivery.",
  "Back down to 17°F.",
  "The light inside is out as well.",
  "Fine all evening.",
];

/** The week before, in the mornings and the evenings. */
const week: HistoryEntry[] = readings.map((text, index) => {
  const day = 7 + Math.floor(index / 2);
  const time = index % 2 ? "22:30" : "06:10";
  const names = ["Mon", "Tues", "Wednes", "Thurs", "Fri", "Satur"];
  return {
    id: `w${index}`,
    day: `${names[day - 7]}day ${day} June`,
    time,
    dateTime: `2027-06-${String(day).padStart(2, "0")}T${time}`,
    who: index % 2 ? "Odile" : "Marcus",
    text,
  };
});

export default function Demo({
  many,
  fails,
  closed,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <History
      {...props}
      key={`${many}${fails}`}
      label="Freezer two"
      entries={many ? [...week, ...night] : night}
      closedText={
        closed && "Reyes fixed it on Tuesday, so this note is closed."
      }
      onAdd={async (text) => {
        await new Promise((done) => setTimeout(done, 900));
        if (fails) throw new Error("No connection");
        return {
          id: `h${Date.now()}`,
          day: "Monday 14 June",
          time: "05:58",
          who: "Marcus",
          text,
        };
      }}
    />
  );
}
