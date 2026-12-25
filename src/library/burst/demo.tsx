"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import { Burst } from "./burst";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  const [round, setRound] = useState(0);
  return (
    <div className="flex max-w-full flex-col items-center gap-10 pt-6">
      <Burst
        {...props}
        // A changed setting plays it too.
        replay={`${round} ${Object.values(props).join(" ")}`}
        className="w-fit max-w-full"
      >
        <p className="flex items-center gap-3 rounded-2xl border border-border bg-card py-3 pr-5 pl-3 font-semibold text-card-foreground shadow-base">
          <svg aria-hidden viewBox="0 0 32 32" className="size-8 shrink-0">
            <circle cx="16" cy="16" r="16" fill="var(--primary)" />
            <path
              d="m9.5 16.5 4.5 4.5 8.5-9.5"
              fill="none"
              stroke="var(--primary-foreground)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Seat 14A is yours
        </p>
      </Burst>
      <Button size="sm" variant="outline" onClick={() => setRound(round + 1)}>
        Play again
      </Button>
    </div>
  );
}
