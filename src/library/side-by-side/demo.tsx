"use client";

import Image from "next/image";
import { useState } from "react";
import { photo } from "@/lib/photos";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { SideBySide } from "./side-by-side";

const houses = [
  {
    id: "smithy",
    name: "The Smithy",
    photo: "smithy",
    alt: "A low house of grey stone with three chimneys",
    facts: ["€367", "6 min", "One double, two singles"],
    odd: "The floor slopes to the door",
  },
  {
    id: "tooth",
    name: "Under the Tooth",
    photo: "tooth",
    alt: "A large house below a pointed mountain",
    facts: ["€543", "21 min", "Two doubles, three singles"],
    odd: "Steep stairs to the top rooms",
  },
  {
    id: "last-stop",
    name: "Last Stop",
    photo: "last-stop",
    alt: "A white and dark farmhouse at the end of a road",
    facts: ["€411", "34 min", "One double, two singles"],
    odd: "The bus turns round under the window",
  },
] as const;

const labels = ["All of it", "Up the road", "Beds"];

export default function Demo({ count, pictures }: DemoProps<typeof meta>) {
  const [removed, setRemoved] = useState<readonly string[]>([]);
  const shown = houses
    .slice(0, count)
    .filter(({ id }) => !removed.includes(id));
  const items = shown.length > 0 ? shown : houses.slice(0, 1);
  return (
    <SideBySide
      className="max-w-5xl"
      aria-label="Houses side by side"
      items={items.map(({ id, name, photo: picture, alt }) => ({
        id,
        name,
        image: pictures && (
          <Image
            src={photo(picture, 600)}
            alt={alt}
            fill
            loading="eager"
            sizes="300px"
          />
        ),
      }))}
      rows={[
        ...labels.map((label, at) => ({
          label,
          values: items.map(({ facts }) => facts[at]),
          strong: at === 0,
        })),
        { label: "Odd about it", values: items.map(({ odd }) => odd) },
        { label: "Dogs", values: items.map(() => "Two at most, €20 each") },
        { label: "Arrive", values: items.map(() => "From 16:00") },
      ]}
      actions={
        removed.length > 0 && (
          <Button variant="outline" onClick={() => setRemoved([])}>
            Put them back
          </Button>
        )
      }
      onRemove={
        items.length > 1 ? (id) => setRemoved([...removed, id]) : undefined
      }
    />
  );
}
