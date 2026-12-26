"use client";

import { callsAWeek } from "@/lib/smeech";
import type { DemoProps } from "@/registry/define";
import { LineChart } from "./line-chart";
import type meta from "./meta";

const { thisAutumn, lastAutumn, partialFrom, remarks } = callsAWeek;

/** The weeks from Monday 2 August 2027. */
const weeks = lastAutumn.map((_, index) => {
  const date = new Date(`${callsAWeek.firstWeek}T00:00Z`);
  date.setUTCDate(date.getUTCDate() + index * 7);
  const write = (month: "short" | "long") =>
    date.toLocaleDateString("en-GB", {
      day: "numeric",
      month,
      timeZone: "UTC",
    });
  return {
    // Some browsers write "Sept".
    label: write("short").replace("Sept", "Sep"),
    longLabel: `Week of ${write("long")}`,
  };
});

export default function Demo({
  compare,
  soFar,
  remark,
  loading,
}: DemoProps<typeof meta>) {
  const values = soFar ? thisAutumn : thisAutumn.slice(0, partialFrom);
  return (
    <LineChart
      className="w-full"
      title="Calls a week"
      summary={
        compare
          ? "The phone rang 47 times last week. In the same week last autumn it was 38."
          : "The phone rang 47 times last week, more than in any week since August."
      }
      labels={compare ? weeks : weeks.slice(0, values.length)}
      lines={[
        { name: "This autumn", values },
        ...(compare
          ? [
              {
                name: "Last autumn",
                inSentence: "last autumn",
                values: lastAutumn,
              },
            ]
          : []),
      ]}
      partialFrom={soFar ? partialFrom : undefined}
      remarks={remark && compare ? remarks : []}
      format={(value) => `${value} ${value === 1 ? "call" : "calls"}`}
      words={{ item: "Week" }}
      loading={loading}
    />
  );
}
