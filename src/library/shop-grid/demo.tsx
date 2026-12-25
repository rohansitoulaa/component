"use client";

import Image from "next/image";
import { photo } from "@/lib/photos";
import { pots, uses } from "@/lib/shop";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { ShopGrid } from "./shop-grid";

const products = pots.map(({ photo: name, alt, focus, ...pot }, index) => ({
  ...pot,
  href: `/shop/${pot.id}`,
  image: (
    <Image
      src={photo(name, 900)}
      alt={alt}
      fill
      // The first row is on screen at once.
      loading={index < 4 ? "eager" : "lazy"}
      sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
      style={{ objectPosition: focus }}
    />
  ),
}));

export default function Demo({
  state,
  columns,
  showFilters,
}: DemoProps<typeof meta>) {
  const nothing = state === "nothing fits";
  return (
    <ShopGrid
      // The starting filters count once, so a new state starts over.
      key={state}
      className="w-full"
      products={products}
      uses={uses}
      defaultFilters={
        nothing ? { uses: ["pasta"], price: [1000, 2000] } : undefined
      }
      columns={columns === 3 ? 3 : 4}
      showFilters={showFilters || nothing}
      pageSize={columns === 3 ? 9 : 8}
      loading={state === "loading"}
      failed={state === "failed"}
      onRetry={() => {}}
      onAdd={() => {}}
    />
  );
}
