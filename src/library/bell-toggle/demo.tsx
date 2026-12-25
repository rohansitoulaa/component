"use client";

import { useState } from "react";
import type { DemoProps } from "@/registry/define";
import { BellToggle } from "./bell-toggle";
import type meta from "./meta";

export default function Demo({ count, ...props }: DemoProps<typeof meta>) {
  const [sent, setSent] = useState(0);
  return (
    <div className="flex flex-col items-center gap-4">
      <BellToggle
        {...props}
        offLabel="Tell me when it's back"
        onLabel="You're on the list"
      />
      <div className="flex flex-wrap items-center justify-center gap-3">
        <BellToggle
          {...props}
          defaultPressed
          offLabel="Notify me"
          onLabel="Messages"
          count={count + sent}
        />
        <button
          type="button"
          onClick={() => setSent(sent + 1)}
          className="cursor-pointer rounded-lg px-2 py-1 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          Send one
        </button>
      </div>
    </div>
  );
}
