"use client";

import type { DemoProps } from "@/registry/define";
import { HeroMotion } from "./hero-motion";
import type meta from "./meta";

const note = (
  <>
    <p>Freezer two is acting up again. Moved the dough to one.</p>
    <p className="mt-1 text-muted-foreground">Odile</p>
  </>
);

export default function Demo({ autoPlay, ...props }: DemoProps<typeof meta>) {
  return (
    <HeroMotion
      {...props}
      // Starts over when it is turned on again.
      key={String(autoPlay)}
      autoPlay={autoPlay}
      className="w-full"
      title={
        <>
          Written at&nbsp;23:40. <br />
          Read at&nbsp;05:55.
        </>
      }
      description="The night shift writes it down. The morning reads it before the lights are on."
      actions={[{ label: "Start a free month", href: "/start" }]}
      scenes={[
        { label: "Night", time: "23:40", content: note },
        {
          label: "Morning",
          time: "05:55",
          content: (
            <>
              {note}
              <p className="mt-6 xl:mt-8">
                Read it on the bus. Reyes comes at seven.
              </p>
              <p className="mt-1 text-muted-foreground">Marcus</p>
            </>
          ),
        },
      ]}
    />
  );
}
