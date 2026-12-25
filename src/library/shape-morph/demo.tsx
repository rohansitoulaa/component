"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/library/button/button";
import fjord from "@/library/card-stack/fjord.svg";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { ShapeMorph } from "./shape-morph";

export default function Demo(props: DemoProps<typeof meta>) {
  const [round, setRound] = useState(0);
  const replay = `${round} ${Object.values(props).join(" ")}`;
  return (
    <div className="flex max-w-full flex-col items-center gap-4">
      <div className="flex items-center gap-5">
        <ShapeMorph {...props} replay={replay} className="w-32 sm:w-36">
          <Image
            src={fjord}
            alt="A red cabin by a fjord"
            loading="eager"
            className="size-full object-cover"
          />
        </ShapeMorph>
        <ShapeMorph
          {...props}
          replay={replay}
          shapes={["drop", "hexagon", "blob", "star"]}
          className="w-20"
        />
      </div>
      <Button size="sm" variant="outline" onClick={() => setRound(round + 1)}>
        Play again
      </Button>
    </div>
  );
}
