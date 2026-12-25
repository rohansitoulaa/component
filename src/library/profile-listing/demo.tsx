"use client";

import Image from "next/image";
import { photo, type PhotoName } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { ProfileListing } from "./profile-listing";

const rooms: {
  name: string;
  details: string;
  price: number;
  photo: PhotoName;
  alt: string;
  focus: string;
}[] = [
  {
    name: "Room 7",
    details: "Sleeps two, sees both tides",
    price: 210,
    photo: "room-lamp",
    alt: "A bed with blue cushions under a warm lamp",
    focus: "40% 60%",
  },
  {
    name: "Room 2",
    details: "Sleeps two, with a desk nobody works at",
    price: 165,
    photo: "room-secretary",
    alt: "A roll-top desk with a lamp beside a window",
    focus: "60% 42%",
  },
  {
    name: "Room 5",
    details: "Sleeps one and a dog",
    price: 145,
    photo: "room-window",
    alt: "An unmade bed beside a tall green window",
    focus: "50% 65%",
  },
  {
    name: "Room 6",
    details: "Sleeps two, and the bath is deep",
    price: 195,
    photo: "room-bath",
    alt: "A white bath at a window, a wooden chair beside it",
    focus: "50% 60%",
  },
  {
    name: "Room 1",
    details: "Sleeps two, forty stairs from the car",
    price: 155,
    photo: "room-stairs",
    alt: "Sun on steep wooden stairs",
    focus: "50% 60%",
  },
  {
    name: "Room 4",
    details: "Sleeps two, over the kitchen",
    price: 165,
    photo: "room-towel",
    alt: "A grey towel on a ring, sun across the wall",
    focus: "50% 35%",
  },
];

export default function Demo({
  cover,
  rating,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <ProfileListing
      {...props}
      // Starts over with another number.
      key={props.showFirst}
      name="Tidewaiter, the old customs house at Saltreath"
      cover={
        cover && (
          <Image
            src={photo("customs-house", 2400)}
            alt="A stone house with two chimneys, buoys and pots at the door"
            fill
            loading="eager"
            sizes="100vw"
            className="object-[50%_65%]"
          />
        )
      }
      about="Nine rooms and one front door. We give you the tide times with the key. Breakfast is until eleven, and dogs eat before you do."
      contact={{
        label: "Ask the desk",
        href: "mailto:desk@tidewaiter.example",
      }}
      rating={rating ? { value: 4.9, count: 318, href: "/reviews" } : undefined}
      facts={[
        { value: "2011", label: "First guest" },
        { value: "40 min", label: "Until Maud answers" },
        { value: "97 of 100", label: "Questions answered" },
      ]}
      listingsTitle="Six of the nine"
      listings={rooms.map(({ photo: name, alt, focus, ...room }, index) => ({
        ...room,
        href: `/rooms/${room.name.toLowerCase().replace(" ", "-")}`,
        photos: [
          <Image
            key={name}
            src={photo(name, 900)}
            alt={alt}
            fill
            loading={!cover && index < 3 ? "eager" : "lazy"}
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
            style={{ objectPosition: focus }}
          />,
        ],
      }))}
      currency="GBP"
      locale="en-GB"
    />
  );
}
