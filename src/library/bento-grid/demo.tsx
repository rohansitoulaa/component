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
          id: "cove",
          size: "wide",
          image: (
            <Image
              src={photo("cove", 1800)}
              alt="Fishing boats pulled up on a shingle beach below a small village"
              fill
              sizes="(min-width: 1440px) 850px, (min-width: 1024px) 66vw, 100vw"
              className="object-[60%_60%]"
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
              src={photo("breakfast-table", 1200)}
              alt="Eggs, tomatoes, salmon and tea on a marble table"
              fill
              sizes="(min-width: 1024px) 34vw, (min-width: 768px) 50vw, 100vw"
              className="object-[45%_65%]"
            />
          ),
          content:
            "Breakfast is until eleven. Nobody has been turned away at five past.",
        },
        {
          id: "dogs",
          tone: "muted",
          content: (
            <p className="mt-auto text-2xl leading-tight font-semibold tracking-[-0.01em] text-balance">
              Two dogs at most. Yours and ours.
            </p>
          ),
        },
        {
          id: "room",
          image: (
            <Image
              src={photo("room-lamp", 1200)}
              alt="A bed with blue cushions beside a warm lamp, a picture of the sea on the wall"
              fill
              sizes="(min-width: 1024px) 42vw, (min-width: 768px) 50vw, 100vw"
              className="object-[40%_60%]"
            />
          ),
        },
        {
          id: "rooms",
          content: (
            <p className="mt-auto text-3xl leading-tight font-semibold tracking-[-0.02em] text-balance xl:text-4xl xl:leading-tight">
              Nine rooms, no two the same shape.
            </p>
          ),
        },
      ]}
    />
  );
}
