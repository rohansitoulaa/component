"use client";

import Image from "next/image";
import { useRef } from "react";
import { photo, type PhotoName } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import { ContactBooking } from "./contact-booking";
import type meta from "./meta";

function getImage(name: PhotoName, focus: string) {
  return (
    <Image
      src={photo(name, 900)}
      alt=""
      fill
      // Tall photos in a wide box, once the room is booked.
      sizes="(min-width: 1024px) 34vw, 100vw"
      style={{ objectPosition: focus }}
    />
  );
}

const rooms = [
  {
    id: "2",
    name: "Room 2",
    detail: "With the desk",
    price: 165,
    sleeps: 2,
    image: getImage("room-secretary", "60% 42%"),
    taken: ["2027-06-18", "2027-06-19", "2027-07-02"],
  },
  {
    id: "5",
    name: "Room 5",
    detail: "Over the garden",
    price: 145,
    sleeps: 2,
    image: getImage("room-window", "50% 65%"),
    taken: ["2027-06-16", "2027-07-03"],
  },
  {
    id: "7",
    name: "Room 7",
    detail: "Under the eaves",
    price: 210,
    sleeps: 3,
    image: getImage("room-lamp", "40% 60%"),
    taken: ["2027-06-18", "2027-07-02", "2027-07-03"],
  },
];

/** The low water in daylight. It comes 49 minutes later every day. */
function getLowWater(day: string) {
  const days = (Date.parse(day) - Date.parse("2027-06-11")) / 86_400_000;
  const tide = 12 * 60 + 25;
  const earliest = 8 * 60;
  const minutes = 16 * 60 + 17 + days * 49 - earliest;
  const low = earliest + (((minutes % tide) + tide) % tide);
  const pad = (value: number) => String(value).padStart(2, "0");
  const text = `${pad(Math.floor(low / 60))}:${pad(low % 60)}`;
  return { text, label: `low water ${text}` };
}

const isSaturday = (day: string) => new Date(day).getUTCDay() === 6;

export default function Demo({
  showTides,
  minNights,
  answer,
  ...props
}: DemoProps<typeof meta>) {
  const asked = useRef(0);

  return (
    <ContactBooking
      {...props}
      // Starts over when one of the options changes.
      key={`${minNights} ${answer}`}
      className="w-full"
      title="When are you coming?"
      today="2027-06-09"
      unavailable={["2027-06-25", "2027-06-26"]}
      rooms={rooms}
      dayNote={showTides ? getLowWater : undefined}
      dayNoteLabel="The small times are low water. You can walk out an hour before."
      shortcuts={[
        { label: "This weekend", arrive: "2027-06-11", leave: "2027-06-13" },
        { label: "Next weekend", arrive: "2027-06-18", leave: "2027-06-20" },
        {
          label: "Three nights midweek",
          arrive: "2027-06-21",
          leave: "2027-06-24",
        },
      ]}
      minNights={(arrive) => Math.max(minNights, isSaturday(arrive) ? 2 : 1)}
      maxGuests={3}
      noScript="The calendar needs JavaScript. Ring 01632 960117 and we’ll look for you."
      onRequest={async () => {
        await new Promise((done) => setTimeout(done, 1200));
        asked.current += 1;
        if (answer === "fails") throw new Error("Not sent");
        // Somebody was faster, but only the first time.
        if (answer === "just taken" && asked.current === 1) return "taken";
      }}
    />
  );
}
