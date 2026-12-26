"use client";

import Image from "next/image";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { StayCard } from "./stay-card";

const photos = [
  {
    id: "photo-1697807650304-907257330a3e",
    alt: "Black cabin with a lit deck among autumn trees",
  },
  {
    id: "photo-1697807713050-b0e7d00956a2",
    alt: "Kettle on a wood stove beside an open door",
  },
  {
    id: "photo-1697807713040-b5fb60d6f012",
    alt: "Table and bench in a wood-walled corner",
  },
  {
    id: "photo-1697807646004-31ae73a1a625",
    alt: "Chairs around a fire pit outside the cabin",
  },
];

/** What the cabin costs on top, once. */
const cleaning = 45;

export default function Demo({
  hasNights,
  price,
  nights,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <StayCard
      {...props}
      price={price}
      nights={nights}
      total={hasNights ? price * nights + cleaning : undefined}
      className="max-w-xs"
      photos={photos.map(({ id, alt }, index) => (
        <Image
          key={id}
          loading={index === 0 ? "eager" : "lazy"}
          src={`https://images.unsplash.com/${id}?w=1200&q=80&fit=crop&auto=format`}
          alt={alt}
          fill
          sizes="20rem"
        />
      ))}
      photosLabel="Photos of the cabin"
      name="Kettle Creek Cabin"
      place="Woodstock, New York"
      details="Sleeps 4, with a stove and a fire pit"
    />
  );
}
