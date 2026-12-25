"use client";

import Image from "next/image";
import { photo as getPhoto } from "@/lib/photos";
import { pots } from "@/lib/shop";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { ProfileMaker } from "./profile-maker";

const money = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  trailingZeroDisplay: "stripIfInteger",
});

export default function Demo({ photo, ...props }: DemoProps<typeof meta>) {
  return (
    <ProfileMaker
      {...props}
      // Starts over with another number.
      key={props.showFirst}
      name="Nell Ashdown"
      lines={[
        "I make bowls for soup eaten standing up, in a unit behind the tyre place in Hathersby.",
        "Two firings a month. About one pot in ten doesn’t make it, and those live in my garden.",
      ]}
      photo={
        photo && (
          <Image
            src={getPhoto("throwing", 1200)}
            alt="Wet hands shaping a bowl on a potter’s wheel"
            fill
            loading="eager"
            sizes="(min-width: 1024px) 34vw, 100vw"
            className="object-[48%_60%]"
          />
        )
      }
      emailTitle="Broke one? Want forty?"
      email="nell@dunnock.example"
      links={[
        { label: "The shop", href: "/shop" },
        { label: "When the kiln opens", href: "/firings" },
      ]}
      workTitle="Out of the last few firings"
      work={pots.map((pot) => ({
        title: pot.name,
        detail: `${pot.detail}, ${money.format(pot.price / 100)}`,
        href: `/shop/${pot.id}`,
        image: (
          <Image
            src={getPhoto(pot.photo, 900)}
            alt={pot.alt}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            style={{ objectPosition: pot.focus }}
          />
        ),
      }))}
    />
  );
}
