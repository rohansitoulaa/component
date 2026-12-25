"use client";

import Image from "next/image";
import { photo, type PhotoName } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { RoomList } from "./room-list";

const rooms: {
  number: number;
  detail: string;
  line: string;
  price: number;
  photo?: PhotoName;
  alt?: string;
  focus?: string;
}[] = [
  {
    number: 7,
    detail: "Under the eaves",
    line: "31 stairs, then a beam you’ll meet once.",
    price: 210,
    photo: "room-lamp",
    alt: "A bed with blue cushions, a warm lamp and a picture of the sea",
    focus: "object-[40%_60%]",
  },
  {
    number: 2,
    detail: "With the desk",
    line: "The lamp reaches all of it, and the curtains are thick enough for noon.",
    price: 165,
    photo: "room-secretary",
    alt: "A lamp on an old roll-top desk beside a window with a dark red curtain",
    focus: "object-[60%_42%]",
  },
  {
    number: 5,
    detail: "Over the garden",
    line: "Tom cuts the herbs under your window at quarter past seven.",
    price: 145,
    photo: "room-window",
    alt: "An unmade bed beside a tall window full of green",
    focus: "object-[50%_65%]",
  },
  {
    number: 6,
    detail: "The bath",
    line: "It stands at the window. At low water you can count the boats from it.",
    price: 195,
  },
  {
    number: 1,
    detail: "By the door",
    line: "No step from the lane to the shower. Dogs sleep here.",
    price: 155,
  },
  {
    number: 4,
    detail: "Two beds",
    line: "Two single beds, one bath, no argument.",
    price: 165,
  },
];

const words = ["One", "Two", "Three", "Four", "Five", "Six"];

export default function Demo({
  items,
  size,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <RoomList
      {...props}
      className="w-full"
      size={size}
      title={
        size === "small"
          ? "Or one of these."
          : `${words[items - 1]} of the nine.`
      }
      action={{ label: "All nine, with prices", href: "/rooms" }}
      rooms={rooms
        .slice(0, items)
        .map(({ number, photo: name, alt = "", focus, ...room }, index) => ({
          ...room,
          name: `Room ${number}`,
          href: `/rooms/${number}`,
          image: name && (
            <Image
              src={photo(name, 1800)}
              alt={alt}
              fill
              loading={index === 0 ? "eager" : "lazy"}
              // Narrow windows are tall, so the photo needs more than their width.
              sizes="(min-width: 1024px) 50vw, 100vw"
              className={focus}
            />
          ),
        }))}
    />
  );
}
