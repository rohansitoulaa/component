"use client";

import { useState } from "react";
import { bookings, hours, now, people } from "@/lib/smeech";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { WeekCalendar, type CalendarBooking } from "./week-calendar";

/** The first frost was last night. */
const busy: CalendarBooking[] = [
  {
    id: "busy-night",
    title: "Quarry House",
    start: "2027-10-05T02:10",
    end: "2027-10-05T03:30",
    person: people[0],
    detail: "The chimney was on fire. It is out.",
  },
  ...["Corbin", "Fell", "Reading Room", "The Plough", "Whitlock"].map(
    (title, index) => ({
      id: `busy-${title}`,
      title,
      start: "2027-10-05T13:30",
      end: index % 2 ? "2027-10-05T14:30" : "2027-10-05T15:00",
      person: people[index % people.length],
      state: "unconfirmed" as const,
    }),
  ),
];

export default function Demo({
  people: hasPeople,
  add,
  busy: isBusy,
  fails,
  loading,
}: DemoProps<typeof meta>) {
  const [added, setAdded] = useState<CalendarBooking[]>([]);
  return (
    <WeekCalendar
      className="w-full"
      now={now}
      hours={hours}
      bookings={loading ? [] : [...bookings, ...(isBusy ? busy : []), ...added]}
      people={hasPeople ? people : undefined}
      onAdd={
        add
          ? (day, time) =>
              setAdded((all) => [
                ...all,
                {
                  id: `added-${all.length}`,
                  title: "Somebody new",
                  start: `${day}T${time}`,
                  end: `${day}T${String(Math.min(Number(time.slice(0, 2)) + 1, 23)).padStart(2, "0")}:${time.slice(3)}`,
                  state: "unconfirmed",
                },
              ])
          : undefined
      }
      loading={loading}
      error={
        fails ? "The week didn’t load. This one is from 10:05." : undefined
      }
    />
  );
}
