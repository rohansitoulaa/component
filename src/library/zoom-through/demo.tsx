"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { scenes } from "./scenes";
import { ZoomThrough } from "./zoom-through";

export default function Demo(props: DemoProps<typeof meta>) {
  // Keeps counting, so the way round never runs out in either direction.
  const [step, setStep] = useState(0);
  const index = ((step % scenes.length) + scenes.length) % scenes.length;
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-3">
      <ZoomThrough
        {...props}
        {...scenes[index].point}
        scene={step}
        className="aspect-video w-full rounded-xl"
      >
        {scenes[index].picture}
      </ZoomThrough>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => setStep((now) => now - 1)}
        >
          Back
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setStep((now) => now + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
