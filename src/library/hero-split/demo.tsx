"use client";

import Image from "next/image";
import { photo } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import { HeroSplit } from "./hero-split";
import type meta from "./meta";

export default function Demo({ tag, ...props }: DemoProps<typeof meta>) {
  return (
    <HeroSplit
      {...props}
      className="w-full"
      title="Bowls for soup eaten standing up."
      description={
        "Speckled stoneware, thrown in Hathersby. It\u00a0goes in the dishwasher."
      }
      actions={[{ label: "See the bowls", href: "/shop/bowls" }]}
      tag={
        tag
          ? { label: "Small bowl", price: "£18", href: "/shop/small-bowl" }
          : undefined
      }
      image={
        <Image
          src={photo("small-bowl", 2400)}
          alt="Two small speckled bowls, one tipped inside the other"
          fill
          loading="eager"
          fetchPriority="high"
          // On a phone it is wide and shown tall, so it needs more than its box.
          sizes="(min-width: 1440px) 1000px, (min-width: 768px) 75vw, (min-width: 640px) 100vw, 167vw"
          className="object-[50%_70%]"
        />
      }
    />
  );
}
