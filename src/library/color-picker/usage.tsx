"use client";

import { useState } from "react";
import { ColorPicker } from "./color-picker";

export function BrandColor({ saved }: { saved: string | null }) {
  const [color, setColor] = useState(saved);

  return (
    <ColorPicker
      name="brand"
      label="Brand colour"
      value={color}
      onValueChange={setColor}
      startFrom="var(--primary)"
      swatches={[
        { name: "Clay", value: "#c8553d" },
        { name: "Lagoon", value: "#2a9d8f" },
      ]}
      showValue
    />
  );
}
