"use client";

import type { DemoProps } from "@/registry/define";
import { BarChart } from "./bar-chart";
import type meta from "./meta";

const counts = [5, 4, 4, 3, 5, 6, 5, 4, 6, 5, 3, 7, 8, 5];
const days = "Mon Tue Wed Thu Fri Sat Sun".split(" ");
const longDays =
  "Monday Tuesday Wednesday Thursday Friday Saturday Sunday".split(" ");

/** The nights up to Sunday 13 June. */
function getNights(count: number) {
  return Array.from({ length: count }, (_, index) => {
    const ago = count - 1 - index;
    const date = new Date(Date.UTC(2027, 5, 13 - ago));
    const weekday = (date.getUTCDay() + 6) % 7;
    const month = date.getUTCMonth() === 5 ? "June" : "May";
    return {
      label: `${days[weekday]} ${date.getUTCDate()}`,
      longLabel: `${longDays[weekday]} ${date.getUTCDate()} ${month}`,
      value: counts[(counts.length * 3 - 1 - ago) % counts.length],
    };
  });
}

const add = (items: { value: number }[]) =>
  items.reduce((sum, { value }) => sum + value, 0);

export default function Demo({
  bars,
  compare,
  loading,
}: DemoProps<typeof meta>) {
  const items = getNights(bars);
  const isCompared = compare && bars > 7;
  const week = items.slice(-7);
  return (
    <BarChart
      className="w-full"
      title="How many notes a night"
      summary={
        isCompared
          ? `${add(week)} notes this week. Saturday 12 June had the most, eight.`
          : `${add(items)} notes in ${bars} nights. Saturday 12 June had the most, eight.`
      }
      items={items}
      compareFrom={isCompared ? bars - 7 : 0}
      names={["Before", "This week"]}
      format={(value) => `${value} ${value === 1 ? "note" : "notes"}`}
      labels={{ item: "Night", value: "Notes" }}
      loading={loading}
    />
  );
}
