"use client";

import Image from "next/image";
import type { DemoProps } from "@/registry/define";
import { EventCard } from "./event-card";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <EventCard
      {...props}
      className="max-w-2xl"
      photo={
        <Image
          loading="eager"
          src="https://images.unsplash.com/photo-1519139116361-2ea84d04a4aa?w=1200&q=80&fit=crop&auto=format"
          alt="Two double basses side by side in an orchestra"
          fill
          sizes="(min-width: 48rem) 17rem, 100vw"
        />
      }
      title="Six basses, no violins"
      starts="2027-02-13T19:30"
      venue="Tannery Hall, Leeds"
      code="Row F, seat 11"
      cancelLabel="Cancel"
    />
  );
}
