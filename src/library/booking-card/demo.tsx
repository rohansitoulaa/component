"use client";

import type { DemoProps } from "@/registry/define";
import { BookingCard } from "./booking-card";
import type meta from "./meta";

const days = [
  { date: "2027-01-28", times: ["09:30", "11:00", "14:15", "16:45"] },
  { date: "2027-01-29", times: [] },
  { date: "2027-01-30", times: ["10:00", "10:45"] },
  { date: "2027-02-01", times: ["08:45", "12:30", "13:15", "15:00", "17:30"] },
  { date: "2027-02-02", times: ["09:30", "16:00", "16:45"] },
  { date: "2027-02-03", times: ["11:15", "14:00"] },
  { date: "2027-02-04", times: [] },
  { date: "2027-02-05", times: ["09:00", "13:30", "15:45"] },
];

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <BookingCard
      {...props}
      className="max-w-sm"
      title="Cut and dry with Marta"
      description="50 minutes at the Harbour Street salon"
      days={days}
      changeLabel="Change time"
    />
  );
}
