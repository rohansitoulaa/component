"use client";

import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Slider } from "./slider";

export default function Demo({ range, ...props }: DemoProps<typeof meta>) {
  const shared = {
    ...props,
    label: "Price per night",
    min: 0,
    max: 400,
    format: (price: number) => `$${price}`,
    className: "max-w-xs",
  };

  return range ? (
    <Slider key="two" {...shared} defaultValue={[80, 220]} />
  ) : (
    <Slider key="one" {...shared} defaultValue={150} />
  );
}
