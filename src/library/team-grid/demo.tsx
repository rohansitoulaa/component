"use client";

import Image from "next/image";
import { photo } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { TeamGrid } from "./team-grid";

const people = [
  {
    time: "05:40",
    line: "Ines lights the oven.",
    name: "Ines Corrigan",
    role: "kitchen",
    href: "/people/ines",
    photo: "team-kitchen",
    alt: "Tattooed forearms plating greens with a spoon",
    focus: "object-[55%_60%] md:object-[52%_60%]",
  },
  {
    time: "07:15",
    line: "Tom cuts the herbs, if the slugs left any.",
    name: "Tom Rudge",
    role: "garden",
    href: "/people/tom",
    photo: "team-garden",
    alt: "Hands holding sage and rosemary in front of a checked shirt",
    focus: "object-[45%_90%] md:object-[46%_70%]",
  },
  {
    time: "09:30",
    line: "Maud strips the beds.",
    name: "Maud Pellow",
    role: "rooms",
    href: "/people/maud",
    photo: "team-linen",
    alt: "Two stacks of folded white linen",
    focus: "object-[80%_55%]",
  },
  {
    time: "13:30",
    line: "Wyn brings the boat in before the water goes.",
    name: "Wyn Tregear",
    role: "boat",
    href: "/people/wyn",
    photo: "team-boat",
    alt: "Two hands pulling a rope over dark green water",
    focus: "object-[40%_50%]",
  },
] as const;

export default function Demo({
  order,
  columns,
  ...props
}: DemoProps<typeof meta>) {
  const sorted =
    order === "name"
      ? people.toSorted((a, b) => a.name.localeCompare(b.name))
      : people;

  return (
    <TeamGrid
      {...props}
      className="w-full"
      columns={columns === 3 ? 3 : 4}
      title="Who’s up when"
      people={sorted.map(({ photo: name, alt, focus, ...person }) => ({
        ...person,
        image: (
          <Image
            // Wide photos shown tall, so they need more than their box.
            src={photo(name, 1400)}
            alt={alt}
            fill
            sizes="(min-width: 768px) 60vw, 50vw"
            className={focus}
          />
        ),
      }))}
    />
  );
}
