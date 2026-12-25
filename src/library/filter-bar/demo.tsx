"use client";

import { useState } from "react";
import type { DemoProps } from "@/registry/define";
import { FilterBar, type FilterValues } from "./filter-bar";
import type meta from "./meta";

const kinds = { broken: "Broken", todo: "To do", known: "To know" };
const states = { open: "Open", done: "Done", away: "Thrown away" };
const people = {
  p1: "Marcus Bell",
  p2: "Odile Marchetti",
  p3: "Priya Raman",
  p4: "Reyes Okafor",
  p5: "Tomas Varga",
};

const notes = [
  ["Freezer two is acting up again.", "broken", "open", "p2", "Sun 23:40"],
  ["The rye is slow tonight.", "known", "open", "p2", "Sun 23:05"],
  ["Out of small boxes.", "todo", "open", "p2", "Sun 22:30"],
  ["The school wants 40 rolls, not 30.", "todo", "open", "p5", "Sun 21:15"],
  ["Mixer trips the fuse on speed three.", "broken", "open", "p1", "Sat 05:20"],
  ["Back door sticks when it rains.", "broken", "done", "p4", "Fri 16:10"],
  ["New rye flour from Thursday on.", "known", "done", "p1", "Wed 11:45"],
  ["Descale the steam oven.", "todo", "done", "p3", "Tue 14:00"],
  [
    "Mrs Alder pays at the end of the month.",
    "known",
    "open",
    "p3",
    "Mon 09:30",
  ],
].map(([title, kind, state, by, time]) => ({ title, kind, state, by, time }));

type Note = (typeof notes)[number];

function getShown(values: FilterValues, without?: string) {
  return notes.filter(
    (note) =>
      note.title
        .toLowerCase()
        .includes((values.q ?? "").trim().toLowerCase()) &&
      (["kind", "state", "by"] as const).every(
        (name) =>
          name === without || !values[name] || note[name] === values[name],
      ),
  );
}

export default function Demo({ counts, ...props }: DemoProps<typeof meta>) {
  const [values, setValues] = useState<FilterValues>({ kind: "broken" });
  const shown = getShown(values);

  const getOptions = (
    name: "kind" | "state" | "by",
    names: Record<string, string>,
  ) => {
    const others: Note[] = getShown(values, name);
    return Object.entries(names).map(([value, label]) => ({
      value,
      label,
      count: counts
        ? others.filter((note) => note[name] === value).length
        : undefined,
    }));
  };

  return (
    <div className="min-h-96 bg-background pt-3 text-foreground">
      <FilterBar
        {...props}
        search={{ name: "q", label: "Search notes", value: values.q }}
        filters={[
          {
            name: "kind",
            label: "Kind",
            anyLabel: "Any kind",
            options: getOptions("kind", kinds),
            value: values.kind,
          },
          {
            name: "state",
            label: "State",
            anyLabel: "Any state",
            options: getOptions("state", states),
            value: values.state,
          },
          {
            name: "by",
            label: "By",
            anyLabel: "Anybody",
            options: getOptions("by", people),
            value: values.by,
          },
        ]}
        onChange={setValues}
        resultLabel={shown.length === 1 ? "1 note" : `${shown.length} notes`}
      />
      <ul className="mx-4 divide-y divide-border border-y border-border md:mx-8">
        {shown.map(({ title, by, time }) => (
          <li
            key={title}
            className="flex flex-wrap justify-between gap-x-6 py-2.5"
          >
            <span className="wrap-anywhere">{title}</span>
            <span className="text-sm/6 text-muted-foreground">
              {people[by as keyof typeof people]}, {time}
            </span>
          </li>
        ))}
        {shown.length === 0 && (
          <li className="py-6 text-muted-foreground">
            No note says that. Take a filter away.
          </li>
        )}
      </ul>
    </div>
  );
}
