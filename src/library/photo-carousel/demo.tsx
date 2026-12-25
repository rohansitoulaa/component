"use client";

import Image from "next/image";
import { photo, type PhotoName } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { PhotoCarousel } from "./photo-carousel";

const stops: {
  photo: PhotoName;
  name: string;
  text: string;
  alt: string;
  focus: string;
}[] = [
  {
    photo: "customs-house",
    name: "Our door",
    text: "Turn left. The cobbles are slippery until about ten.",
    alt: "Old stone houses along a narrow lane",
    focus: "object-[50%_65%]",
  },
  {
    photo: "harbour-dusk",
    name: "The wall",
    text: "Four minutes. Sit on the side without the gulls.",
    alt: "Stone houses around a harbour in the evening",
    focus: "object-[70%_60%]",
  },
  {
    photo: "green-boat",
    name: "Pell’s boat",
    text: "If it’s gone, there will be crab on the menu tonight.",
    alt: "A single green boat on still water",
    focus: "object-center",
  },
  {
    photo: "cove",
    name: "The cove",
    text: "Eleven minutes, and only at low water. Ask us when that is.",
    alt: "Fishing boats in a small cove",
    focus: "object-[60%_60%]",
  },
  {
    photo: "dog-dusk",
    name: "The far end",
    text: "Biscuit turns round here. Most people do.",
    alt: "A black dog by the sea at dusk",
    focus: "object-[60%_48%]",
  },
  {
    photo: "boat-dusk",
    name: "The way back",
    text: "The boats lie down when the water leaves. We’ve left the lamp on.",
    alt: "Boats lying on the sand in the last light",
    focus: "object-[40%_100%]",
  },
];

export default function Demo({
  count,
  words,
  shape,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <PhotoCarousel
      {...props}
      className="w-full"
      shape={shape}
      title="Out of the door and left, before breakfast."
      description="Twenty-five minutes there and back, if you don’t talk to anyone."
      items={stops
        .slice(0, count)
        .map(({ photo: name, alt, focus, ...stop }, index) => ({
          name: words && stop.name,
          text: words && stop.text,
          image: (
            <Image
              src={photo(name, 1600)}
              alt={alt}
              fill
              loading={index < 3 ? "eager" : "lazy"}
              sizes="(min-width: 1024px) 58vw, (min-width: 768px) 62vw, 86vw"
              className={focus}
            />
          ),
        }))}
    />
  );
}
