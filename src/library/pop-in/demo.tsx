"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/library/button/button";
import city from "@/library/card-stack/city.svg";
import fjord from "@/library/card-stack/fjord.svg";
import forest from "@/library/card-stack/forest.svg";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { PopIn } from "./pop-in";

const trips = [
  { picture: fjord, name: "Fjord" },
  { picture: forest, name: "Forest" },
  { picture: city, name: "City" },
];

export default function Demo(props: DemoProps<typeof meta>) {
  const [round, setRound] = useState(0);
  return (
    <div className="flex max-w-full flex-col items-center gap-5">
      <PopIn
        {...props}
        // A changed setting plays it too.
        replay={`${round} ${Object.values(props).join(" ")}`}
        className="flex justify-center gap-3 sm:gap-4"
      >
        {trips.map(({ picture, name }) => (
          <figure
            key={name}
            className="w-20 overflow-hidden rounded-2xl border border-border bg-card text-center text-sm font-medium text-card-foreground shadow-base"
          >
            <Image
              src={picture}
              alt=""
              loading="eager"
              className="aspect-square w-full object-cover"
            />
            <figcaption className="py-1.5">{name}</figcaption>
          </figure>
        ))}
      </PopIn>
      <Button size="sm" variant="outline" onClick={() => setRound(round + 1)}>
        Play again
      </Button>
    </div>
  );
}
