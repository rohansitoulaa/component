"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Typewriter } from "./typewriter";

const menu = ["Fresh bread at seven", "Soup at noon", "Candles lit by eight"];

export default function Demo(props: DemoProps<typeof meta>) {
  const [round, setRound] = useState(0);
  return (
    <div className="flex max-w-full flex-col items-center gap-4 text-center">
      <Typewriter
        {...props}
        key={round}
        text={menu}
        className="text-2xl font-semibold sm:text-3xl"
      />
      <Button size="sm" variant="outline" onClick={() => setRound(round + 1)}>
        Play again
      </Button>
    </div>
  );
}
