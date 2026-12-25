"use client";

import { useState } from "react";
import { PricingCard } from "./pricing-card";

export function WorkshopPlan() {
  const [yearly, setYearly] = useState(false);

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={yearly}
          onChange={(event) => setYearly(event.target.checked)}
        />
        Pay yearly
      </label>
      <PricingCard
        highlighted
        title="Workshop"
        description="For studios that also teach"
        price={{ monthly: 64, yearly: 53 }}
        billing={yearly ? "yearly" : "monthly"}
        billingNote={{
          monthly: "Billed monthly",
          yearly: "$636 billed yearly",
        }}
        features={["200 members", "Class sign-ups and payments"]}
        actionLabel="Choose Workshop"
        href="/checkout?plan=workshop"
      />
    </>
  );
}
