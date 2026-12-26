import { BarChart } from "./bar-chart";

export function OrdersPerDay({
  days,
}: {
  /** The last 14 days. Null where the count isn't in yet. */
  days: { date: string; orders: number | null }[];
}) {
  const write = (date: string, weekday: "short" | "long") =>
    new Date(`${date}T00:00Z`).toLocaleDateString("en-GB", {
      weekday,
      day: "numeric",
      month: weekday === "long" ? "long" : undefined,
      timeZone: "UTC",
    });
  const count = (some: typeof days) =>
    some.reduce((sum, { orders }) => sum + (orders ?? 0), 0);
  return (
    <BarChart
      title="Orders a day"
      summary={`${count(days.slice(7))} this week, ${count(days.slice(0, 7))} the week before.`}
      items={days.map(({ date, orders }) => ({
        label: write(date, "short"),
        longLabel: write(date, "long"),
        value: orders,
      }))}
      compareFrom={7}
      names={["Week before", "This week"]}
      emptyText="No orders in these two weeks."
    />
  );
}
