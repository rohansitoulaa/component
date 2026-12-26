import { LineChart } from "./line-chart";

type Month = { month: string; now: number | null; before: number | null };

export function BookingsPerMonth({
  months,
  soFar,
}: {
  /** From January, up to this month. Null where nobody counted. */
  months: Month[];
  /** Whether the last month isn't over yet. */
  soFar: boolean;
}) {
  const write = (month: string, length: "short" | "long") =>
    new Date(`${month}-01T00:00Z`).toLocaleDateString("en-GB", {
      month: length,
      timeZone: "UTC",
    });
  const count = (year: "now" | "before") =>
    months.reduce((sum, month) => sum + (month[year] ?? 0), 0);
  return (
    <LineChart
      title="Bookings a month"
      summary={`${count("now")} since January. By now last year it was ${count("before")}.`}
      labels={months.map(({ month }) => ({
        label: write(month, "short"),
        longLabel: write(month, "long"),
      }))}
      lines={[
        { name: "This year", values: months.map(({ now }) => now) },
        {
          name: "Last year",
          inSentence: "last year",
          values: months.map(({ before }) => before),
        },
      ]}
      partialFrom={soFar ? months.length - 1 : undefined}
      emptyText="No bookings this year yet."
    />
  );
}
