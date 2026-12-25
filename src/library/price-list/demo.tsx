"use client";

import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { PriceList, type PriceListGroup } from "./price-list";

const groups: PriceListGroup[] = [
  {
    title: "Something’s wrong",
    items: [
      {
        name: "Chimney and vent flashing",
        text: "The metal that keeps water out where something sticks through the roof.",
        price: 380,
        from: true,
        detail: "One morning",
        href: "/repairs/ceiling-stain",
      },
      {
        name: "Wind damage",
        text: "Missing or lifted shingles, matched as closely as the sun allows.",
        price: 450,
        from: true,
        detail: "Same week",
        href: "/repairs/wind",
      },
      {
        name: "A leaking skylight",
        text: "New flashing round it. The glass is hardly ever to blame.",
        price: 540,
        from: true,
        detail: "One day",
        href: "/repairs/skylight",
      },
      {
        name: "A valley that lets water in",
        text: "Where two roofs meet and everything ends up.",
        price: 620,
        from: true,
        detail: "One day",
        href: "/repairs/valley",
      },
      {
        name: "A tarp tonight",
        text: "It holds until we can fix it properly.",
        price: 240,
        detail: "Same day",
        href: "/repairs/tarp",
      },
    ],
  },
  {
    title: "Just looking",
    items: [
      {
        name: "An inspection",
        text: "Up, round and down again, with photos. It comes off the price if we do the job.",
        price: 95,
        detail: "One hour",
        href: "/repairs/inspection",
      },
    ],
  },
  {
    title: "A new roof",
    note: "For a house of about 1,600 square feet.",
    items: [
      {
        name: "Asphalt",
        text: "What most houses here have. Quiet and easy to patch.",
        price: 9800,
        from: true,
        detail: "Two days",
        href: "/new-roofs/asphalt",
      },
      {
        name: "Metal",
        text: "Snow slides off it. So do cats.",
        price: 15200,
        from: true,
        detail: "Three days",
        href: "/new-roofs/metal",
      },
      {
        name: "Cedar",
        text: "Smells good for a year and turns grey for thirty.",
        price: 17400,
        from: true,
        detail: "Five days",
        href: "/new-roofs/cedar",
      },
      {
        name: "Slate",
        text: "It outlives whoever pays for it. We’d want to see the rafters first.",
      },
    ],
  },
];

export default function Demo({
  showText,
  showTime,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <PriceList
      {...props}
      className="w-full"
      title="What it costs, before the ladder goes up"
      description="You get a number first, and it stays the number. If we find more, we stop and ask."
      groups={groups.map((group) => ({
        ...group,
        items: group.items.map((item) => ({
          ...item,
          text: showText && item.text,
          detail: showTime && item.detail,
        })),
      }))}
    />
  );
}
