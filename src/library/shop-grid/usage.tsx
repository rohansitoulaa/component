"use client";

import Image from "next/image";
import { useState } from "react";
import { ShopGrid, type ShopGridFilters } from "./shop-grid";

const products = [
  {
    id: "breakfast-bowl",
    name: "Breakfast bowl",
    detail: "14 cm, holds 550 ml",
    price: 2600,
    uses: ["soup"],
    href: "/shop/breakfast-bowl",
    image: <Image src="/photos/breakfast-bowl.jpg" alt="" fill sizes="25vw" />,
  },
  {
    id: "tall-bottle",
    name: "Tall bottle",
    detail: "27 cm",
    price: 6200,
    uses: ["flowers"],
    href: "/shop/tall-bottle",
    image: <Image src="/photos/tall-bottle.jpg" alt="" fill sizes="25vw" />,
    soldOut: "Sold out. Next firing 14 May.",
  },
];

/** `start` comes from the page's searchParams, so a shared link opens the same shelves. */
export function Shop({ start }: { start: ShopGridFilters }) {
  const [filters, setFilters] = useState(start);

  return (
    <ShopGrid
      products={products}
      uses={[
        { value: "soup", label: "Soup" },
        { value: "flowers", label: "Flowers" },
      ]}
      filters={filters}
      onFiltersChange={(next) => {
        setFilters(next);
        const query = new URLSearchParams(next.uses.map((use) => ["for", use]));
        if (next.price) query.set("price", next.price.join("-"));
        if (next.inStock) query.set("stock", "1");
        window.history.replaceState(null, "", `?${query}`);
      }}
      onAdd={async ({ id }) => {
        const body = JSON.stringify({ id });
        const response = await fetch("/api/bag", { method: "POST", body });
        if (!response.ok) throw new Error("It isn't in the bag");
      }}
    />
  );
}
