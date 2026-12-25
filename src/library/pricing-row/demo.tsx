"use client";

import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { PricingRow, type PricingRowPlan } from "./pricing-row";

const plans: PricingRowPlan[] = [
  {
    name: "One place",
    from: 1,
    to: 1,
    price: 19,
    detail: "Everyone on every shift. Notes stay for a year.",
  },
  {
    name: "Two to five",
    from: 2,
    to: 5,
    price: 49,
    detail: "The same, and any place can read the others.",
  },
  {
    name: "Six or more",
    from: 6,
    to: 50,
    price: 9,
    per: "each",
    detail: "The same, and one page with only what’s still broken.",
  },
];

export default function Demo({
  places,
  billing,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <PricingRow
      {...props}
      // Starts over when one of the options changes.
      key={`${places} ${billing}`}
      className="w-full"
      plans={plans}
      defaultValue={places}
      defaultBilling={billing}
      action={{ label: "Start a free month", href: "/start" }}
      overLimit={{
        text: "Ring us, we’ll work it out.",
        action: { label: "(503) 555-0188", href: "tel:+15035550188" },
      }}
    />
  );
}
