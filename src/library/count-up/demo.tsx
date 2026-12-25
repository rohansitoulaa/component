"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import { CountUp } from "./count-up";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  const [round, setRound] = useState(0);
  return (
    <div className="flex max-w-full flex-col items-center gap-4 text-center">
      <CountUp
        {...props}
        // Starts over, so a new duration can be seen.
        key={`${round} ${props.duration}`}
        suffix=" km"
        className="text-4xl font-semibold tracking-tight sm:text-5xl"
      />
      <Button size="sm" variant="outline" onClick={() => setRound(round + 1)}>
        Play again
      </Button>
    </div>
  );
}
