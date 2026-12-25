"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/library/button/button";
import dunes from "@/library/card-stack/dunes.svg";
import type { DemoProps } from "@/registry/define";
import { LightSweep } from "./light-sweep";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  const [round, setRound] = useState(0);
  const replay = `${round} ${Object.values(props).join(" ")}`;
  return (
    <div className="flex max-w-full flex-col items-center gap-4">
      <LightSweep {...props} replay={replay} className="w-fit max-w-full">
        <Image
          src={dunes}
          alt="Dunes at sunset"
          loading="eager"
          className="h-28 w-48 rounded-2xl object-cover sm:h-32 sm:w-56"
        />
      </LightSweep>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <LightSweep {...props} replay={replay} className="w-fit">
          <Button size="sm">Book the trek</Button>
        </LightSweep>
        <Button size="sm" variant="outline" onClick={() => setRound(round + 1)}>
          Play again
        </Button>
      </div>
    </div>
  );
}
