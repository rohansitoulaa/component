"use client";

import { useState } from "react";
import { SegmentedControl } from "@/library/segmented-control/segmented-control";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { StatsRow, type StatsRowItem } from "./stats-row";

const periods: Record<
  string,
  { period: string; changeLabel: string; items: StatsRowItem[] }
> = {
  week: {
    period: "Monday 7 to Sunday 13 June",
    changeLabel: "on the week before",
    items: [
      {
        title: "Notes left at night",
        value: 38,
        change: 18.8,
        data: [4, 6, 5, 3, 7, 8, 5],
        dataLabel: "Between three and eight a night, most of them on Saturday.",
      },
      { title: "Read before six", value: 34, change: 9.7 },
      { title: "Still broken", value: 3, change: 50, goodWhen: "down" },
      {
        title: "Calls to someone asleep",
        value: 1,
        change: -75,
        goodWhen: "down",
      },
    ],
  },
  month: {
    period: "14 May to 13 June",
    changeLabel: "on the month before",
    items: [
      {
        title: "Notes left at night",
        value: 151,
        change: 6.3,
        data: [29, 35, 32, 38],
        dataLabel: "From 29 notes in the first week to 38 in the last.",
      },
      { title: "Read before six", value: 129, change: 11.2 },
      { title: "Still broken", value: 3, change: 0, goodWhen: "down" },
      {
        title: "Calls to someone asleep",
        value: 9,
        change: -40,
        goodWhen: "down",
      },
    ],
  },
};

export default function Demo({
  items,
  error,
  ...props
}: DemoProps<typeof meta>) {
  const [name, setName] = useState("week");
  const shown = periods[name];

  return (
    <StatsRow
      {...props}
      title="Nights at Alder Street"
      period={shown.period}
      changeLabel={shown.changeLabel}
      items={shown.items.slice(0, items)}
      error={
        error
          ? "The figures didn’t come through. The notes themselves are fine."
          : undefined
      }
      action={
        <SegmentedControl
          label="Period"
          size="sm"
          bounce={0}
          options={[
            { value: "week", label: "Week" },
            { value: "month", label: "Month" },
          ]}
          value={name}
          onValueChange={(next) => setName(next ?? "week")}
        />
      }
    />
  );
}
