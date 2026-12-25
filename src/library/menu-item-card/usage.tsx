"use client";

import Image from "next/image";
import { MenuItemCard, type MenuPicks } from "./menu-item-card";

type RamenProps = {
  ordered: number;
  addToOrder: (dish: string, picks: MenuPicks) => void;
};

export function Ramen({ ordered, addToOrder }: RamenProps) {
  return (
    <MenuItemCard
      name="Sesame miso ramen"
      description="Soft egg, sweetcorn, pak choi and minced pork"
      photo={<Image src="/menu/ramen.jpg" alt="" fill sizes="7rem" />}
      price={14.5}
      options={[
        { name: "Spice", choices: [{ label: "Mild" }, { label: "Fierce" }] },
        {
          name: "Extras",
          multiple: true,
          choices: [{ label: "Second egg", price: 2 }],
        },
      ]}
      count={ordered}
      onAdd={(picks) => addToOrder("sesame-miso-ramen", picks)}
    />
  );
}
