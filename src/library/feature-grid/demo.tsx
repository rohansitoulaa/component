"use client";

import Image from "next/image";
import { photo } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import { FeatureGrid } from "./feature-grid";
import type meta from "./meta";

const items = [
  {
    title: "A brown ring on the bedroom ceiling",
    description:
      "Usually the metal round a chimney or vent, not the shingles. One morning’s work.",
    detail: "From $380",
    href: "/repairs/ceiling-stain",
  },
  {
    title: "Grit in the gutter after rain",
    description:
      "That’s the coating washing off old shingles. We’ll tell you how many winters are left.",
    detail: "$95 for the look",
    href: "/repairs/inspection",
  },
  {
    title: "Shingles on the lawn",
    description:
      "Photograph the lawn and the roof. Most wind damage is patched the same week.",
    detail: "From $450",
    href: "/repairs/wind",
  },
  {
    title: "Daylight through the attic boards",
    description:
      "Put a bucket under it and call. There are tarps on the truck.",
    detail: "Same day",
    href: "/repairs/emergency",
  },
];

export default function Demo({
  columns,
  prices,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <FeatureGrid
      {...props}
      className="w-full"
      columns={columns === 3 ? 3 : 2}
      title="What have you spotted?"
      items={
        prices ? items : items.map((item) => ({ ...item, detail: undefined }))
      }
      image={
        <Image
          // It is wide and shown tall, so it needs more than its box.
          src={photo("roof-rain", 1600)}
          alt="Rain pouring off a gutter onto dark shingles"
          fill
          loading="eager"
          sizes="(min-width: 1440px) 750px, (min-width: 1024px) 60vw, (min-width: 768px) 125vw, 100vw"
          className="object-[70%_45%]"
        />
      }
    />
  );
}
