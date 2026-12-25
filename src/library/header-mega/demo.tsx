"use client";

import Image from "next/image";
import { useState } from "react";
import { photo } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import { HeaderMega } from "./header-mega";
import type meta from "./meta";

type Pot = {
  id: string;
  name: string;
  detail: string;
  size: string;
  uses: string;
  picture?: Parameters<typeof photo>[0];
  focus?: string;
};

const pots: Pot[] = [
  {
    id: "breakfast-bowl",
    name: "Breakfast bowl",
    detail: "£26",
    size: "14 cm",
    uses: "soup, porridge",
    picture: "breakfast-bowl",
    focus: "50% 55%",
  },
  {
    id: "mug",
    name: "Mug",
    detail: "£28",
    size: "350 ml",
    uses: "coffee, tea, soup",
    picture: "mug",
    focus: "52% 50%",
  },
  {
    id: "pasta-bowl",
    name: "Pasta bowl",
    detail: "£32",
    size: "21 cm",
    uses: "pasta, stew",
    picture: "pasta-bowl",
    focus: "50% 60%",
  },
  {
    id: "serving-bowl",
    name: "Serving bowl",
    detail: "£68",
    size: "28 cm",
    uses: "pasta, salad",
    picture: "serving-bowl",
    focus: "50% 60%",
  },
  {
    id: "cup",
    name: "Cup",
    detail: "£22",
    size: "220 ml",
    uses: "coffee, tea",
    picture: "cup",
    focus: "66% 65%",
  },
  {
    id: "pourer",
    name: "Pourer",
    detail: "£54",
    size: "24 cm",
    uses: "oil, flowers",
    picture: "pourer",
    focus: "52% 60%",
  },
  {
    id: "dark-jug",
    name: "Dark jug",
    detail: "£58",
    size: "20 cm",
    uses: "water, flowers",
    picture: "dark-jug",
    focus: "47% 65%",
  },
  {
    id: "tall-bottle",
    name: "Tall bottle",
    detail: "Back 14 May",
    size: "27 cm",
    uses: "flowers",
    picture: "bottle",
    focus: "62% 60%",
  },
  {
    id: "small-bowl",
    name: "Small bowl",
    detail: "£18",
    size: "11 cm",
    uses: "olives, ice cream",
  },
  {
    id: "lidded-jar",
    name: "Lidded jar",
    detail: "£46",
    size: "500 ml",
    uses: "salt, sugar",
  },
];

const groups = [
  {
    label: "Soup and porridge",
    href: "#soup",
    pots: ["breakfast-bowl", "mug"],
  },
  {
    label: "Pasta and stew",
    href: "#pasta",
    pots: ["pasta-bowl", "serving-bowl"],
  },
  { label: "Coffee and tea", href: "#coffee", pots: ["cup", "mug"] },
  {
    label: "Flowers",
    href: "#flowers",
    pots: ["pourer", "dark-jug", "tall-bottle"],
  },
];

function toLink(id: string) {
  const { name, detail, picture, focus } = pots.find((pot) => pot.id === id)!;
  return {
    label: name,
    href: `#${id}`,
    detail,
    image: picture && (
      <Image
        src={photo(picture, 1400)}
        alt=""
        fill
        loading="eager"
        sizes="(min-width: 1440px) 640px, 50vw"
        style={{ objectPosition: focus }}
      />
    ),
  };
}

const menus = [
  {
    label: "Shop",
    groups: groups.map(({ pots: ids, ...group }) => ({
      ...group,
      links: ids.map(toLink),
    })),
    all: { label: "All ten pots", href: "#all" },
  },
];

export default function Demo({
  columns,
  bagCount,
  ...props
}: DemoProps<typeof meta>) {
  /** What the list under the header is narrowed to. It isn't part of it. */
  const [wanted, setWanted] = useState("");
  const found = pots.filter(({ name, uses }) =>
    `${name} ${uses}`.toLowerCase().includes(wanted.toLowerCase()),
  );

  const count =
    found.length === 0
      ? "Nothing"
      : `${found.length} ${found.length === 1 ? "pot" : "pots"}`;

  return (
    <div className="w-full">
      <HeaderMega
        {...props}
        columns={columns === 3 ? 3 : 2}
        className="sticky top-0"
        logo="Dunnock"
        homeHref="#all"
        menus={menus}
        links={[
          { label: "Journal", href: "/journal" },
          { label: "Something broke", href: "/broken" },
        ]}
        bagCount={bagCount}
        bagHref="/bag"
        onSearch={setWanted}
        onClick={(event) => {
          const { hash } = (event.target as Element).closest("a") ?? {};
          if (!hash) return;
          const group = groups.find(({ href }) => href === hash);
          setWanted(group ? hash.slice(1) : "");
        }}
      />
      <main
        id="all"
        className="min-h-[150svh] bg-muted px-4 py-12 md:px-8 md:py-16 xl:px-20"
      >
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl">
            <span role="status">
              {wanted
                ? `${count} for ${wanted}`
                : "Ten pots, that’s all of them"}
            </span>
          </h1>
          <ul className="mt-8 divide-y divide-border border-y border-border">
            {found.map(({ id, name, detail, size, uses }) => (
              <li
                key={id}
                id={id}
                className="grid scroll-mt-24 grid-cols-[1fr_auto] items-baseline gap-x-6 py-4 text-lg md:grid-cols-[12rem_1fr_auto]"
              >
                <span className="font-semibold">{name}</span>
                <span className="order-last text-muted-foreground md:order-none">
                  {size}, for {uses}
                </span>
                <span className="tabular-nums">{detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}
