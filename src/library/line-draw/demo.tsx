"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import { LineDraw } from "./line-draw";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  const [round, setRound] = useState(0);
  return (
    <div className="flex max-w-full flex-col items-center gap-4">
      <LineDraw
        {...props}
        // A changed setting plays it too.
        replay={`${round} ${Object.values(props).join(" ")}`}
      >
        <svg
          role="img"
          aria-label="A bicycle with a basket"
          viewBox="0 0 240 140"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-32 w-auto max-w-full sm:h-36"
        >
          <path d="M8 134h224" stroke="var(--muted-foreground)" />
          <circle cx="58" cy="98" r="34" />
          <circle cx="182" cy="98" r="34" />
          <path
            d="M58 98 86 52h76l-46 46H58l58 0-34-58"
            stroke="var(--primary)"
          />
          <path d="m182 98-24-66h20c8 0 8 12 0 12" stroke="var(--primary)" />
          <path d="M70 38h26" />
          <circle cx="116" cy="98" r="8" fill="var(--primary)" />
          <path d="M116 98l10 16M120 116h12" />
          <path
            d="M176 52h38l-5 24h-28z"
            fill="color-mix(in oklab, var(--destructive) 30%, transparent)"
            stroke="var(--destructive)"
          />
          <path d="M184 48c-2-12 6-16 10-22M200 48c0-10 4-12 10-16" />
        </svg>
      </LineDraw>
      <Button size="sm" variant="outline" onClick={() => setRound(round + 1)}>
        Play again
      </Button>
    </div>
  );
}
