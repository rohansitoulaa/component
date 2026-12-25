"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Parallax } from "./parallax";

const blend = (share: number) =>
  `color-mix(in oklab, var(--primary) ${share}%, var(--card))`;

/** Reaches past the edges, so moving never shows a gap. */
const layer = "absolute -inset-15 h-[calc(100%+7.5rem)] w-[calc(100%+7.5rem)]";
const scene = {
  "aria-hidden": true,
  viewBox: "0 0 400 280",
  preserveAspectRatio: "xMidYMid slice",
  className: layer,
} as const;

export default function Demo(props: DemoProps<typeof meta>) {
  const [round, setRound] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <Parallax
        {...props}
        replay={round}
        className="h-36 w-full max-w-72 rounded-2xl sm:h-40"
      >
        <svg {...scene}>
          <path fill={blend(14)} d="M0 0h400v280H0z" />
          <circle cx="262" cy="112" r="20" fill="var(--destructive)" />
        </svg>
        <svg {...scene}>
          <path
            fill={blend(34)}
            d="M0 280V170l60-44 52 36 58-62 66 66 44-30 58 40 62-34v138z"
          />
        </svg>
        <svg {...scene}>
          <path
            fill={blend(62)}
            d="M0 280v-92c50-26 96-22 146-4s96 16 140-6 80-14 114 2v100z"
          />
        </svg>
        <svg {...scene}>
          <path
            fill="color-mix(in oklab, var(--primary) 70%, var(--background))"
            d="M0 280v-64c60-14 120 8 190 4s140-26 210-8v68zM112 216l16-52 16 52zM134 218l12-38 12 38zM268 214l18-62 18 62z"
          />
        </svg>
      </Parallax>
      <Button size="sm" variant="outline" onClick={() => setRound(round + 1)}>
        Play again
      </Button>
    </div>
  );
}
