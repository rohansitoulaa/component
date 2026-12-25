"use client";

import Image from "next/image";
import { photo } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { RoomDetail } from "./room-detail";

const pictures = [
  {
    name: "room-window",
    alt: "An unmade bed beside a tall window full of green",
    focus: "object-[50%_65%]",
  },
  {
    name: "room-bath",
    alt: "A white bath at a window with thin curtains, a wooden chair beside it",
    focus: "object-[50%_60%]",
  },
  {
    name: "room-stairs",
    alt: "Sun on steep wooden stairs with a rail",
    focus: "object-[50%_60%]",
  },
  {
    name: "room-towel",
    alt: "A towel on a ring, sunlight across the wall",
    focus: "object-[50%_35%]",
  },
] as const;

export default function Demo({ photos, ...props }: DemoProps<typeof meta>) {
  return (
    <RoomDetail
      {...props}
      className="w-full"
      title="Room 5 looks into the garden."
      price={145}
      priceUnit="a night, breakfast in"
      paragraphs={[
        "Tom is down there at quarter past seven, cutting herbs. Leave the window open and you’ll know which ones.",
      ]}
      facts={[
        { name: "Bed", text: "140 wide" },
        { name: "Water", text: "A bath with a shower over it" },
        { name: "Window", text: "East, onto the garden" },
        { name: "Stairs", text: "14, with a rail" },
      ]}
      action={{ label: "Ask for Room 5", href: "/book?room=5" }}
      photosLabel="Photos of Room 5"
      photos={pictures.slice(0, photos).map(({ name, alt, focus }, index) => (
        <Image
          key={name}
          src={photo(name, 1800)}
          alt={alt}
          fill
          loading={index === 0 ? "eager" : "lazy"}
          fetchPriority={index === 0 ? "high" : undefined}
          sizes="(min-width: 768px) 58vw, 100vw"
          className={focus}
        />
      ))}
    />
  );
}
