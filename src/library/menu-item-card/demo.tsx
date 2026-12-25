"use client";

import Image from "next/image";
import type { DemoProps } from "@/registry/define";
import { MenuItemCard } from "./menu-item-card";
import type meta from "./meta";

const options = [
  {
    name: "Spice",
    choices: [{ label: "Mild" }, { label: "Warm" }, { label: "Fierce" }],
  },
  {
    name: "Extras",
    multiple: true,
    choices: [
      { label: "Second egg", price: 2 },
      { label: "More noodles", price: 3.5 },
    ],
  },
];

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <MenuItemCard
      {...props}
      className="max-w-md"
      photo={
        <Image
          loading="eager"
          src="https://images.unsplash.com/photo-1591814468924-caf88d1232e1?w=600&q=80&fit=crop&auto=format"
          alt=""
          fill
          sizes="7rem"
        />
      }
      name="Sesame miso ramen"
      description="Soft egg, sweetcorn, pak choi and minced pork"
      options={options}
    />
  );
}
