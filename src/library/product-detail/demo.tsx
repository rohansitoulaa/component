"use client";

import Image from "next/image";
import { photo } from "@/lib/photos";
import { pots } from "@/lib/shop";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { ProductDetail } from "./product-detail";

const [bowl] = pots;
const back = "Sold out. Next firing 14 May.";

export default function Demo({
  size,
  soldOut,
  drawing,
}: DemoProps<typeof meta>) {
  return (
    <ProductDetail
      // The picked size counts once, so another one starts over.
      key={`${size} ${soldOut}`}
      className="w-full"
      title={bowl.name}
      headline="Deep enough that the milk stays in."
      images={[
        <Image
          key="bowl"
          src={photo("breakfast-bowl", 1600)}
          alt={bowl.alt}
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1024px) 58vw, (min-width: 768px) 50vw, 100vw"
          style={{ objectPosition: bowl.focus }}
        />,
        <Image
          key="family"
          src={photo("bowl-family", 1600)}
          alt="A large bowl with two small grey-green ones in front"
          fill
          sizes="(min-width: 1024px) 58vw, (min-width: 768px) 50vw, 100vw"
          className="object-[55%_65%]"
        />,
      ]}
      sizes={[
        {
          value: "14 cm",
          label: "14 cm",
          price: bowl.price,
          across: 14,
          note: "Holds 550 ml. That’s a can of soup and a bit.",
          soldOut: soldOut === "both" ? back : undefined,
        },
        {
          value: "17 cm",
          label: "17 cm",
          price: 3200,
          across: 17,
          note: "Holds 950 ml. That’s two cans and the bread.",
          soldOut: soldOut === "none" ? undefined : back,
        },
      ]}
      defaultSize={size === "none" ? undefined : size}
      drawing={
        drawing
          ? {
              path: "M-50-52C-50-22-34-6-17-4V0H17V-4C34-6 50-22 50-52Z",
              width: 100,
              height: 52,
            }
          : undefined
      }
      facts={[
        "Dishwasher, yes.",
        "Oven, to 220°C.",
        "Leaves on Thursday.",
        "Broken on arrival, we send another.",
      ]}
      onAdd={() => {}}
      onNotify={() => {}}
      notifyLabel="Email me on 14 May"
      getNotifiedText={(email) => `We’ll write to ${email} on 14 May.`}
    />
  );
}
