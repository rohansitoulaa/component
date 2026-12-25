"use client";

import { useState } from "react";
import type { DemoProps } from "@/registry/define";
import { ColorPicker } from "./color-picker";
import type meta from "./meta";

const ready = [
  { name: "Clay", value: "#c8553d" },
  { name: "Marigold", value: "#e9a23b" },
  { name: "Moss", value: "#5b8c5a" },
  { name: "Lagoon", value: "#2a9d8f" },
  { name: "Plum", value: "#8e5572" },
];

export default function Demo({ swatches, ...props }: DemoProps<typeof meta>) {
  const [color, setColor] = useState<string | null>("#2a9d8f");

  return (
    <div className="flex w-full max-w-xs items-center justify-between gap-4">
      <div className="flex min-w-0 gap-3">
        <span
          aria-hidden
          className="w-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: color ?? undefined }}
        />
        <div className="min-w-0">
          <p className="font-medium">Pottery class</p>
          <p className="text-sm text-muted-foreground">Thursday, 18:30</p>
        </div>
      </div>
      <ColorPicker
        {...props}
        aria-label="Colour of Pottery class"
        swatches={swatches ? ready : undefined}
        value={color}
        onValueChange={setColor}
      />
    </div>
  );
}
