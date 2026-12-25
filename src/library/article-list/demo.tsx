"use client";

import Image from "next/image";
import { photo } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import { ArticleList } from "./article-list";
import type meta from "./meta";

const small = "(min-width: 1024px) 12rem, 10rem";

const articles = [
  {
    title: "Why the freckles never match",
    summary:
      "They’re iron in the clay, and they come up through the glaze wherever they like.",
    href: "/journal/freckles",
    date: "2027-04-12",
    minutes: 4,
    image: (
      <Image
        src={photo("cup-stack", 1600)}
        alt="Two speckled cups stacked at an angle against a dark wall"
        fill
        sizes="(min-width: 1440px) 830px, (min-width: 768px) 66vw, 112vw"
        className="object-[70%_60%]"
      />
    ),
  },
  {
    title: "A pot that fell over",
    href: "/journal/fell-over",
    minutes: 2,
    image: (
      <Image
        src={photo("collapsed", 600)}
        alt=""
        fill
        sizes={small}
        className="object-[30%_55%]"
      />
    ),
  },
  {
    title: "What the thumb is doing",
    href: "/journal/thumb",
    minutes: 8,
    image: (
      <Image
        src={photo("throwing", 600)}
        alt=""
        fill
        sizes={small}
        className="object-[48%_60%]"
      />
    ),
  },
  {
    title: "Nine days of drying, one of worrying",
    href: "/journal/drying",
    minutes: 12,
    image: (
      <Image
        src={photo("drying", 600)}
        alt=""
        fill
        sizes={small}
        className="object-[45%_45%]"
      />
    ),
  },
  {
    title: "Where the dark jug gets its colour",
    href: "/journal/jug",
    minutes: 5,
    image: (
      <Image
        src={photo("dark-jug", 600)}
        alt=""
        fill
        sizes={small}
        className="object-[47%_65%]"
      />
    ),
  },
];

export default function Demo({ items, ...props }: DemoProps<typeof meta>) {
  return (
    <ArticleList
      {...props}
      className="w-full"
      title="From the workshop"
      articles={articles.slice(0, items)}
    />
  );
}
