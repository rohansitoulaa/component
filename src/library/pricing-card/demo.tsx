"use client";

import { useState } from "react";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { PricingCard } from "./pricing-card";

const billings = ["monthly", "yearly"] as const;

const plans = [
  {
    title: "Studio",
    description: "For a shared studio with one kiln",
    price: { monthly: 29, yearly: 24 },
    billingNote: { monthly: "Billed monthly", yearly: "$288 billed yearly" },
    features: ["40 members", "Kiln and wheel booking", "Firing reminders"],
    actionLabel: "Choose Studio",
  },
  {
    title: "Workshop",
    description: "For studios that also teach",
    price: { monthly: 64, yearly: 53 },
    billingNote: { monthly: "Billed monthly", yearly: "$636 billed yearly" },
    features: [
      "200 members",
      "Class sign-ups and payments",
      "Waiting lists that fill themselves",
    ],
    actionLabel: "Choose Workshop",
  },
];

export default function Demo({ highlighted }: DemoProps<typeof meta>) {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  return (
    <div className="@container flex w-full max-w-2xl flex-col items-center gap-4">
      <fieldset className="flex rounded-lg bg-muted p-1">
        <legend className="sr-only">Billing</legend>
        {billings.map((value) => (
          <label
            key={value}
            className="flex cursor-pointer items-center rounded-md px-3 py-1.5 text-sm font-medium capitalize pointer-coarse:min-h-11 has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-ring"
          >
            <input
              type="radio"
              className="sr-only"
              checked={billing === value}
              onChange={() => setBilling(value)}
            />
            {value}
          </label>
        ))}
      </fieldset>
      <div className="grid w-full gap-4 @lg:grid-cols-2">
        <PricingCard
          {...plans[0]}
          billing={billing}
          className="hidden @lg:flex"
        />
        <PricingCard
          {...plans[1]}
          billing={billing}
          highlighted={highlighted}
        />
      </div>
    </div>
  );
}
