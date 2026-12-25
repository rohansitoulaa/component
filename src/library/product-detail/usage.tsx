"use client";

import Image from "next/image";
import { ProductDetail } from "./product-detail";

export function BreakfastBowl() {
  return (
    <ProductDetail
      title="Breakfast bowl"
      headline="Deep enough that the milk stays in."
      images={[
        <Image
          key="bowl"
          src="/photos/breakfast-bowl.jpg"
          alt="White breakfast bowls, stacked and tipped"
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1024px) 58vw, 100vw"
        />,
      ]}
      sizes={[
        {
          value: "14",
          label: "14 cm",
          price: 2600,
          across: 14,
          note: "Holds 550 ml. That’s a can of soup and a bit.",
        },
        {
          value: "17",
          label: "17 cm",
          price: 3200,
          across: 17,
          note: "Holds 950 ml. That’s two cans and the bread.",
        },
      ]}
      drawing={{
        path: "M-50-52C-50-22-34-6-17-4V0H17V-4C34-6 50-22 50-52Z",
        width: 100,
        height: 52,
      }}
      facts={["Dishwasher, yes.", "Oven, to 220°C."]}
      onAdd={async (choice) => {
        const body = JSON.stringify(choice);
        const response = await fetch("/api/bag", { method: "POST", body });
        if (!response.ok) throw new Error("It isn't in the bag");
      }}
    />
  );
}
