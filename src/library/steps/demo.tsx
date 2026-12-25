"use client";

import Image from "next/image";
import { photo } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Steps } from "./steps";

const items = [
  {
    when: "7:30",
    title: "Josie knocks.",
    text: "She wants to see the ceiling first, so don’t tidy up for the roof.",
  },
  {
    when: "7:50",
    title: "The ladder goes up.",
    text: "She follows the water back. It rarely comes in right above the stain.",
  },
  {
    when: "9:00",
    title: "The old metal comes off.",
    text: "It’s loud for about an hour. Cats prefer the basement.",
  },
  {
    when: "11:00",
    title: "We make it rain.",
    text: "One of us stands on the roof with a hose, one in the attic with a flashlight.",
  },
  {
    when: "Noon",
    title: "You get the bill.",
    text: "It has the number on it that you said yes to.",
  },
];

export default function Demo({ image, ...props }: DemoProps<typeof meta>) {
  return (
    <Steps
      {...props}
      // No header here, so it can stop where it starts.
      className="w-full [--steps-top:4rem] xl:[--steps-top:5rem]"
      title="How the morning goes"
      items={items}
      image={
        image && (
          <Image
            src={photo("roof-metal-hands", 1200)}
            alt="Two gloved hands and a work boot, fastening a metal roof"
            fill
            loading="eager"
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-[45%_55%]"
          />
        )
      }
    />
  );
}
