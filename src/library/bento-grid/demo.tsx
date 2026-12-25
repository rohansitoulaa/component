"use client";

import Image from "next/image";
import { photo } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import {
  BentoGrid,
  TideTile,
  type BentoGridProps,
  type Tide,
} from "./bento-grid";
import type meta from "./meta";

const tides: Tide[] = [
  { time: "2027-06-11T03:52", type: "low" },
  { time: "2027-06-11T10:05", type: "high" },
  { time: "2027-06-11T16:17", type: "low" },
  { time: "2027-06-11T22:30", type: "high" },
  { time: "2027-06-12T04:41", type: "low" },
];

export default function Demo({
  gap,
  rowHeight,
  drawCurve,
}: DemoProps<typeof meta>) {
  return (
    <BentoGrid
      className="w-full"
      aria-label="Around the house"
      gap={gap as BentoGridProps["gap"]}
      rowHeight={rowHeight}
      items={[
        {
          id: "harbour",
          size: "wide",
          image: (
            <Image
              src={photo("harbour-dusk", 1800)}
              alt="Stone houses above a beach at low tide, small boats on the sand at dusk"
              fill
              sizes="(min-width: 1440px) 850px, (min-width: 1024px) 66vw, 100vw"
              // Someone stands at the left edge, so it starts further in.
              className="origin-[100%_60%] scale-118 object-[100%_60%]"
            />
          ),
        },
        {
          id: "tide",
          tone: "dark",
          content: (
            <TideTile
              tides={tides}
              now="2027-06-11T15:20"
              drawCurve={drawCurve}
            >
              The mud walk is open from three until six.
            </TideTile>
          ),
        },
        {
          id: "breakfast",
          image: (
            <Image
              src={photo("breakfast-window", 1200)}
              alt="Tea, blue and white plates and a newspaper on a wooden table by a window"
              fill
              sizes="(min-width: 1024px) 34vw, (min-width: 768px) 50vw, 100vw"
              className="object-[50%_75%]"
            />
          ),
          content:
            "Breakfast is until eleven. Nobody has been turned away at five past.",
        },
        {
          id: "dogs",
          image: (
            <Image
              src={photo("dog-dusk", 1200)}
              alt="A black dog wading along a flat shore at dusk"
              fill
              sizes="(min-width: 1024px) 34vw, 100vw"
              className="object-[60%_48%]"
            />
          ),
          content: "Two dogs at most. Yours and ours.",
        },
        {
          id: "room",
          size: "wide",
          image: (
            <Image
              src={photo("room-lamp", 1800)}
              alt="A bed with blue cushions beside a warm lamp, a picture of the sea on the wall"
              fill
              sizes="(min-width: 1440px) 850px, (min-width: 1024px) 66vw, 100vw"
              className="object-[40%_60%]"
            />
          ),
          content: "Nine rooms, no two the same shape.",
        },
      ]}
    />
  );
}
