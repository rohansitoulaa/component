"use client";

import { useState } from "react";
import { Slider } from "./slider";

export function PriceFilter() {
  const [price, setPrice] = useState<[number, number]>([80, 220]);

  return (
    <Slider
      label="Price per night"
      min={0}
      max={400}
      step={10}
      value={price}
      onValueChange={setPrice}
      format={(amount) => `$${amount}`}
    />
  );
}
