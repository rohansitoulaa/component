"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import { LiquidBlobs } from "./liquid-blobs";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  const [round, setRound] = useState(0);
  return (
    <div className="flex max-w-full flex-col items-center gap-12 pt-8">
      <LiquidBlobs
        {...props}
        // A changed setting plays it too.
        replay={`${round} ${Object.values(props).join(" ")}`}
        className="w-fit max-w-full"
      >
        <p className="rounded-full bg-primary px-7 py-3 text-lg font-semibold text-primary-foreground">
          Lake water, 24°
        </p>
      </LiquidBlobs>
      <Button size="sm" variant="outline" onClick={() => setRound(round + 1)}>
        Play again
      </Button>
    </div>
  );
}
