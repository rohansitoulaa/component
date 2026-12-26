"use client";

import { useEffect, useState } from "react";
import { WeekCalendar, type CalendarBooking } from "./week-calendar";

/** What the clock at the business says, wherever the visitor is. */
const getNow = (timeZone: string) =>
  new Date()
    .toLocaleString("sv-SE", {
      timeZone,
      dateStyle: "short",
      timeStyle: "short",
    })
    .replace(" ", "T");

export function TeamWeek({
  bookings,
  initialNow,
}: {
  bookings: CalendarBooking[];
  /** From the server, so that both draw the same. */
  initialNow: string;
}) {
  const [now, setNow] = useState(initialNow);
  useEffect(() => {
    const timer = setInterval(() => setNow(getNow("Europe/London")), 30_000);
    return () => clearInterval(timer);
  }, []);
  return (
    <WeekCalendar
      now={now}
      bookings={bookings}
      hours={[1, 2, 3, 4, 5].map((day) => ({
        day,
        from: "08:00",
        to: "17:00",
      }))}
      closedDays={[{ date: "2027-12-27", reason: "Christmas" }]}
    />
  );
}
