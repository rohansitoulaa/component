import { StatCard } from "./stat-card";

export default function Demo() {
  return (
    <StatCard
      className="max-w-md"
      title="Tables booked"
      value={1284}
      change={8.3}
      changeLabel="on November"
      data={[31, 38, 35, 44, 40, 47, 43, 52, 58, 51, 63, 69]}
      dataLabel="Bookings a day rose from 31 to 69 over the month."
    />
  );
}
