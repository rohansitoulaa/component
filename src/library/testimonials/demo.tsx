"use client";

import Image from "next/image";
import { photo, type PhotoName } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Testimonials } from "./testimonials";

const items: {
  quote: string;
  name: string;
  detail: string;
  house: PhotoName;
  alt: string;
  focus: string;
}[] = [
  {
    quote:
      "The stain over Ellie’s bed was gone by Thursday. I’d painted over it twice.",
    name: "Dana Whitlow",
    detail: "Chimney flashing, Alder Street",
    house: "house-porch",
    alt: "A white house with a porch, two dormers and flower pots",
    focus: "55% 40%",
  },
  {
    quote:
      "Josie went up, came down and said it had ten good years left. She charged me for the look and that was it.",
    name: "Marcus Bell",
    detail: "Inspection, Quarry Road",
    house: "house-lights",
    alt: "A roof corner dusted with snow, with string lights under the eave",
    focus: "60% 55%",
  },
  {
    quote:
      "They went over the driveway with a magnet. My son found one nail. He’d been looking all afternoon.",
    name: "Priya Raman",
    detail: "New roof, Sawmill Lane",
    house: "house-valley",
    alt: "White siding where two dark roofs meet, with roses below",
    focus: "50% 35%",
  },
];

export default function Demo({ photos, ...props }: DemoProps<typeof meta>) {
  return (
    <Testimonials
      {...props}
      className="w-full"
      title="Ask next door"
      items={items.map(({ house, alt, focus, ...item }) => ({
        ...item,
        image: photos && (
          <Image
            src={photo(house, 1600)}
            alt={alt}
            fill
            // Two are wide and shown tall, so they need more than their box.
            sizes="(min-width: 1024px) 80vw, 100vw"
            style={{ objectPosition: focus }}
          />
        ),
      }))}
    />
  );
}
