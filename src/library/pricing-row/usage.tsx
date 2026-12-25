"use client";

import { useState } from "react";
import { PricingRow } from "./pricing-row";

export function LeftnotePricing() {
  const [places, setPlaces] = useState(3);

  return (
    <PricingRow
      plans={[
        { name: "One place", from: 1, to: 1, price: 19 },
        { name: "Two to five", from: 2, to: 5, price: 49 },
        { name: "Six or more", from: 6, to: 50, price: 9, per: "each" },
      ]}
      value={places}
      onValueChange={setPlaces}
      yearlyMonths={10}
      action={{ label: "Start a free month", href: `/start?places=${places}` }}
      overLimit={{
        text: "Ring us, we’ll work it out.",
        action: { label: "(503) 555-0188", href: "tel:+15035550188" },
      }}
    />
  );
}
