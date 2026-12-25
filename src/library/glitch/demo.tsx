"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import { Glitch } from "./glitch";
import type meta from "./meta";
import tower from "./tower.svg";

export default function Demo(props: DemoProps<typeof meta>) {
  const [round, setRound] = useState(0);
  return (
    <div className="flex max-w-full flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
        <Glitch {...props} replay={round}>
          <Image
            src={tower}
            alt="A radio mast sending at night"
            loading="eager"
            className="h-24 w-auto sm:h-28"
          />
        </Glitch>
        <Glitch
          {...props}
          replay={round}
          className="text-3xl font-bold tracking-tight sm:text-4xl"
        >
          Signal lost
        </Glitch>
      </div>
      <Button size="sm" variant="outline" onClick={() => setRound(round + 1)}>
        Play again
      </Button>
    </div>
  );
}
