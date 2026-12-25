"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Particles } from "./particles";

export default function Demo(props: DemoProps<typeof meta>) {
  const [round, setRound] = useState(0);
  return (
    <div className="flex max-w-full flex-col items-center gap-5">
      <Particles
        {...props}
        // A changed setting plays it too.
        replay={`${round} ${Object.values(props).join(" ")}`}
        className="w-fit max-w-full"
      >
        <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 pr-6 text-card-foreground shadow-base">
          <svg aria-hidden viewBox="0 0 48 64" className="h-16 w-12 shrink-0">
            <path fill="var(--destructive)" d="M8 0h12l10 28H18z" />
            <path
              fill="color-mix(in oklab, var(--destructive) 70%, var(--foreground))"
              d="M40 0H28L18 28h12z"
            />
            <circle cx="24" cy="44" r="18" fill="var(--primary)" />
            <path
              d="m24 33 3.4 6.9 7.6 1.1-5.5 5.4 1.3 7.6-6.8-3.6-6.8 3.6 1.3-7.6L13 41l7.6-1.1z"
              fill="var(--primary-foreground)"
            />
          </svg>
          <div>
            <p className="text-lg leading-snug font-semibold">42 km, done</p>
            <p className="text-sm text-muted-foreground">
              Your best time by 6 minutes
            </p>
          </div>
        </div>
      </Particles>
      <Button size="sm" variant="outline" onClick={() => setRound(round + 1)}>
        Play again
      </Button>
    </div>
  );
}
