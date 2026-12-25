"use client";

import { ContactBooking } from "./contact-booking";

export function BookARoom({ today }: { today: string }) {
  return (
    <ContactBooking
      title="When are you coming?"
      today={today}
      unavailable={["2027-06-25", "2027-06-26"]}
      rooms={[
        { id: "2", name: "Room 2", detail: "With the desk", price: 165 },
        {
          id: "5",
          name: "Room 5",
          detail: "Over the garden",
          price: 145,
          taken: ["2027-06-16"],
        },
      ]}
      onRequest={async (request) => {
        const response = await fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(request),
        });
        if (response.status === 409) return "taken";
        if (!response.ok) throw new Error("Not sent");
      }}
    />
  );
}
