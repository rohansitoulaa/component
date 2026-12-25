"use client";

import type { DemoProps } from "@/registry/define";
import { FooterColumns } from "./footer-columns";
import type meta from "./meta";

const groups = [
  {
    title: "Before you buy",
    links: [
      { label: "Sizes", href: "/sizes" },
      { label: "Gift cards", href: "/gift-cards" },
      { label: "Visit the workshop", href: "/visit" },
    ],
  },
  {
    title: "While you wait",
    links: [
      {
        label: "Track a parcel",
        href: "https://post.example/track",
        external: true,
      },
      { label: "Delivery", href: "/delivery" },
      { label: "Change an order", href: "/orders/change" },
    ],
  },
  {
    title: "Once it’s home",
    links: [
      { label: "Dishwasher and oven", href: "/care" },
      { label: "Freckles explained", href: "/journal/freckles" },
      { label: "Spare lids", href: "/lids" },
    ],
  },
  {
    title: "If it breaks",
    links: [
      { label: "Get a new one", href: "/broken" },
      { label: "Mending with gold", href: "/journal/gold" },
      { label: "Plant pot ideas", href: "/journal/plant-pots" },
    ],
  },
];

export default function Demo({
  columns,
  showAddress,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <FooterColumns
      {...props}
      className="w-full"
      columns={columns as 2 | 3 | 4}
      logo="Dunnock"
      address={
        showAddress && (
          <div className="flex flex-col gap-3">
            <p>
              A small brown bird nobody notices, until you find its bright blue
              eggs.
            </p>
            <p>Unit 4, Lower Kiln Lane, Hathersby</p>
            <p>
              <a href="mailto:hello@dunnock.example">hello@dunnock.example</a>
            </p>
          </div>
        )
      }
      groups={groups}
      legal={[
        { label: "© 2027 Dunnock" },
        { label: "Privacy", href: "/privacy" },
        { label: "Terms", href: "/terms" },
        { label: "Prices in pounds, VAT in." },
      ]}
    />
  );
}
