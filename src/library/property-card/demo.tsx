"use client";

import Image from "next/image";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { PropertyCard } from "./property-card";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <PropertyCard
      {...props}
      className="max-w-sm"
      onClick={(event) => event.preventDefault()}
      href="#orchard-lane"
      closed={props.status === "Sold"}
      photo={
        <Image
          loading="eager"
          src="https://images.unsplash.com/photo-1783628092605-6fc6fb2a3b8c?w=1200&q=80&fit=crop&auto=format"
          alt="Brick bungalow with a brown roof behind a wide lawn"
          fill
          sizes="24rem"
        />
      }
      address="27 Orchard Lane, Millbrook"
      baths={2}
      area={props.areaUnit === "m²" ? 156 : 1680}
    />
  );
}
