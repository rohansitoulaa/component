"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { photo } from "@/lib/photos";
import { cart, delivery, pots, toCartLine } from "@/lib/shop";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import { CartDrawer } from "./cart-drawer";
import type meta from "./meta";

/** The bag of every demo, then a row for each thing that can happen to one. */
const rows = [
  ...cart,
  { ...toCartLine("cup", 3), max: 3 },
  { ...toCartLine("pasta-bowl", 1), was: 3000 },
  toCartLine("lidded-jar", 1),
];

function Bag({ side, items: count, freeFrom }: DemoProps<typeof meta>) {
  const [open, setOpen] = useState(true);
  const [lines, setLines] = useState(() => rows.slice(0, count));
  const bagButton = useRef<HTMLButtonElement>(null);
  const inBag = lines.reduce((sum, { quantity }) => sum + quantity, 0);

  return (
    <div className="flex h-svh flex-col bg-background text-foreground">
      <div className="flex shrink-0 items-center justify-between gap-4 px-4 py-2 md:px-8 xl:px-20">
        <p className="text-xl font-bold tracking-[-0.02em]">Dunnock</p>
        <Button
          ref={bagButton}
          variant="outline"
          onClick={() => setOpen(true)}
          className="h-11 tabular-nums"
        >
          Bag, {inBag}
        </Button>
      </div>
      <div className="relative min-h-0 grow">
        <Image
          src={photo("bowl-family", 2400)}
          alt="A large bowl with two small grey-green ones in front"
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(max-aspect-ratio: 4/3) 134vh, 100vw"
          className="object-cover object-[55%_65%]"
        />
      </div>
      <CartDrawer
        open={open}
        onOpenChange={setOpen}
        // It is open from the start here, so nothing had the focus before.
        finalFocus={bagButton}
        side={side}
        items={lines.map(({ photo: name, focus, ...line }) => ({
          ...line,
          href: `/shop/${line.id}`,
          image: (
            <Image
              src={photo(name, 400)}
              alt=""
              fill
              sizes="8rem"
              style={{ objectPosition: focus }}
            />
          ),
        }))}
        onQuantityChange={(id, quantity) =>
          setLines((all) =>
            all.map((line) => (line.id === id ? { ...line, quantity } : line)),
          )
        }
        onRemove={(id) =>
          setLines((all) => all.filter((line) => line.id !== id))
        }
        delivery={delivery.price}
        freeFrom={freeFrom * 100}
        suggest={pots
          .filter(({ soldOut }) => !soldOut)
          .map(({ name, price }) => ({ name: name.toLowerCase(), price }))}
        emptyText="Nothing here yet. The soup’s getting cold."
        emptyAction={{ label: "See the bowls", href: "/shop/bowls" }}
        onCheckout={() => {}}
      />
    </div>
  );
}

export default function Demo(props: DemoProps<typeof meta>) {
  // A new number of rows fills the bag again.
  return <Bag key={props.items} {...props} />;
}
