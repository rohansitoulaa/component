"use client";

import Image from "next/image";
import { photo, type PhotoName } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { RoadList, RoadStrip } from "./road-list";

const houses: {
  at: number;
  name: string;
  text: string;
  detail: string;
  price: number;
  photo: PhotoName;
  alt: string;
  focus: string;
}[] = [
  {
    at: 6,
    name: "The Smithy",
    text: "The old forge is the kitchen now. The floor slopes a hand’s width to the door.",
    detail: "Sleeps 4, 2 bedrooms. Dogs welcome",
    price: 367_00,
    photo: "smithy",
    alt: "A low house of grey stone with three chimneys and firewood along the wall",
    focus: "object-[60%_65%]",
  },
  {
    at: 11,
    name: "Green Shutters",
    text: "Morning sun at seven, shade by four. The river is loud when you sleep with the window open.",
    detail: "Sleeps 5, 3 bedrooms. No dogs",
    price: 438_00,
    photo: "green-shutters",
    alt: "A dark house with green shutters, sun on the meadow in front of it",
    focus: "object-[25%_60%]",
  },
  {
    at: 17,
    name: "The Schoolhouse",
    text: "Two classrooms, one stove. The clock on the wall has said a minute past ten since 1974.",
    detail: "Sleeps 6, 3 bedrooms. Dogs welcome",
    price: 490_00,
    photo: "schoolhouse",
    alt: "Two rows of windows with white curtains in an old wooden wall",
    focus: "object-[50%_55%]",
  },
  {
    at: 21,
    name: "Under the Tooth",
    text: "The Tooth is the mountain behind it, and the sun is gone from the garden by five.",
    detail: "Sleeps 7, 4 bedrooms. Dogs welcome",
    price: 543_00,
    photo: "tooth",
    alt: "A large house of stone and dark wood below a pointed mountain",
    focus: "object-[45%_60%]",
  },
  {
    at: 24,
    name: "Sunny Side",
    text: "The last house to lose the sun. The path from the bus is steep.",
    detail: "Sleeps 4, 2 bedrooms. Dogs welcome",
    price: 456_00,
    photo: "sunny-side",
    alt: "A house of old red-brown wood on a steep meadow",
    focus: "object-[45%_65%]",
  },
  {
    at: 27,
    name: "Two Barns",
    text: "One to sleep in, one for the long table. No phone signal in either.",
    detail: "Sleeps 10, 5 bedrooms. Dogs welcome",
    price: 764_00,
    photo: "two-barns",
    alt: "Two low buildings with grey roofs side by side on a steep meadow",
    focus: "object-[50%_52%]",
  },
  {
    at: 34,
    name: "Last Stop",
    text: "The bus turns round under the window, the last time at ten to eight.",
    detail: "Sleeps 4, 2 bedrooms. Dogs welcome",
    price: 411_00,
    photo: "last-stop",
    alt: "A road going up to a white and dark farmhouse under a green mountain",
    focus: "object-[70%_60%]",
  },
];

const between = [
  { at: 0, text: "Station, shop, bakery until noon." },
  { at: 19, text: "The swimming place. Cold until July." },
  { at: 29, text: "The tarmac ends." },
];

const words = ["One takes", "Two take", "Three take", "Four take", "Five take"];
words.push("Six take", "Seven take");

export default function Demo({
  items,
  line,
  strip,
  size,
  imageSize,
}: DemoProps<typeof meta>) {
  const shown = houses.slice(0, items);
  const last = shown[shown.length - 1];
  return (
    <div className="w-full bg-background">
      {strip && (
        <div className="px-4 pt-12 md:px-8 md:pt-16 xl:px-20">
          <div className="mx-auto max-w-7xl">
            <RoadStrip
              at={last.at}
              stops={[
                { at: 0, label: "Shop, station" },
                { at: 19, label: "Swimming place" },
                { at: 34, label: "Last stop" },
              ]}
            />
          </div>
        </div>
      )}
      <RoadList
        size={size}
        imageSize={imageSize}
        title={`${words[items - 1]} four of you`}
        between={between.filter(({ at }) => at < last.at)}
        items={shown.map(
          ({ at, name, photo: picture, alt, focus, ...house }, index) => ({
            ...house,
            id: name,
            name,
            at: line ? at : undefined,
            detail: line ? house.detail : `${at} min up. ${house.detail}`,
            href: `/places/${name.toLowerCase().replaceAll(" ", "-")}`,
            priceDetail: "3 nights, 4 of you, everything in",
            image: (
              <Image
                src={photo(picture, 1200)}
                alt={alt}
                fill
                loading={index < 2 ? "eager" : "lazy"}
                sizes="(min-width: 1280px) 420px, (min-width: 1024px) 340px, (min-width: 768px) 40vw, 90vw"
                className={focus}
              />
            ),
          }),
        )}
      />
    </div>
  );
}
