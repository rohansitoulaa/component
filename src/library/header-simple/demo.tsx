"use client";

import Image from "next/image";
import { useState } from "react";
import { photo } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import { HeaderSimple } from "./header-simple";
import type meta from "./meta";

/** Something to scroll past. It isn't part of the header. */
const blocks = [
  {
    id: "repairs",
    label: "Repairs",
    text: "Flashing, valleys, lifted shingles and the odd woodpecker hole.",
  },
  {
    id: "new-roofs",
    label: "New roofs",
    text: "Asphalt, cedar or metal. Off on Monday, on by Thursday if the sky behaves.",
  },
  {
    id: "prices",
    label: "Prices",
    text: "You get the number before the ladder goes up, and it stays the number.",
  },
];

export default function Demo({ showHours, ...props }: DemoProps<typeof meta>) {
  const [current, setCurrent] = useState("repairs");

  return (
    <div className="w-full">
      <HeaderSimple
        {...props}
        onClick={(event) => {
          const link = (event.target as Element).closest("a");
          if (link?.hash) setCurrent(link.hash.slice(1));
        }}
        logo="Thackle Roofing"
        homeHref="#repairs"
        links={blocks.map(({ id, label }) => ({
          label,
          href: `#${id}`,
          current: id === current,
        }))}
        phone={{ label: "(541) 555-0142", href: "tel:+15415550142" }}
        hoursLabel={showHours ? "Open until 5" : undefined}
      />
      <div className="relative aspect-4/3 w-full bg-muted md:aspect-21/9">
        <Image
          src={photo("roof-metal-hands", 2400)}
          alt="Two gloved hands and a work boot, fastening a metal roof"
          fill
          loading="eager"
          sizes="100vw"
          className="object-cover object-[45%_55%]"
        />
      </div>
      {blocks.map(({ id, label, text }) => (
        <section
          key={id}
          id={id}
          className="scroll-mt-20 px-4 py-12 md:px-8 md:py-16 xl:px-20 xl:py-20"
        >
          <div className="mx-auto min-h-80 max-w-7xl">
            <h2 className="text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
              {label}
            </h2>
            <p className="mt-4 max-w-xl text-lg text-pretty text-muted-foreground">
              {text}
            </p>
          </div>
        </section>
      ))}
    </div>
  );
}
