"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CartDrawer, type CartDrawerItem } from "./cart-drawer";

const start: CartDrawerItem[] = [
  {
    id: "breakfast-bowl-14",
    name: "Breakfast bowl",
    detail: "14 cm",
    price: 2600,
    quantity: 4,
    href: "/shop/breakfast-bowl",
    image: <Image src="/photos/breakfast-bowl.jpg" alt="" fill sizes="6rem" />,
  },
];

export function Bag() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(start);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Bag
      </button>
      <CartDrawer
        open={open}
        onOpenChange={setOpen}
        items={items}
        onQuantityChange={(id, quantity) =>
          setItems((all) =>
            all.map((item) => (item.id === id ? { ...item, quantity } : item)),
          )
        }
        onRemove={(id) =>
          setItems((all) => all.filter((item) => item.id !== id))
        }
        delivery={550}
        freeFrom={7500}
        suggest={[{ name: "cup", price: 2200 }]}
        emptyAction={{ label: "See the bowls", href: "/shop/bowls" }}
        onCheckout={() => router.push("/checkout")}
      />
    </>
  );
}
