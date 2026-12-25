import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { StatCard } from "./stat-card";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <StatCard
      {...props}
      // Starts over, so a new duration can be seen.
      key={props.duration}
      className="max-w-md"
      title="Tables booked"
      changeLabel="on November"
      data={[31, 38, 35, 44, 40, 47, 43, 52, 58, 51, 63, 69]}
      dataLabel="Bookings a day rose from 31 to 69 over the month."
    />
  );
}
