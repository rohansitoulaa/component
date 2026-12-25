import { StatCard } from "./stat-card";

export function Refunds() {
  return (
    <StatCard
      title="Refunds"
      value={412.5}
      format={{ style: "currency", currency: "EUR" }}
      change={-12.4}
      changeLabel="on last week"
      goodWhen="down"
      data={[96, 88, 74, 81, 52, 60, 41]}
      dataLabel="Refunds fell from 96 to 41 euros a day this week."
    />
  );
}
