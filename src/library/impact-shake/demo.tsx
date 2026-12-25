"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import { ImpactShake } from "./impact-shake";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  const [round, setRound] = useState(0);
  const [landed, setLanded] = useState(0);
  const card = useRef<HTMLDivElement>(null);
  const seen = useInView(card, { once: true, amount: 0.5 });
  const reducedMotion = useReducedMotion();
  return (
    <div className="flex max-w-full flex-col items-center gap-5">
      <ImpactShake
        {...props}
        trigger="manual"
        replay={landed}
        className="w-64 max-w-full"
      >
        <div
          ref={card}
          className="relative rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-base"
        >
          <p className="font-semibold">Roof repair</p>
          <p className="text-sm text-muted-foreground">Invoice 2041</p>
          <p className="mt-3 text-2xl font-bold tabular-nums">$1,840</p>
          <motion.div
            // A changed setting drops the stamp again.
            key={`${round} ${Object.values(props).join(" ")}`}
            // It grows from its corner, so it stays inside the card.
            initial={{ opacity: 0, scale: 1.8 }}
            animate={seen ? { opacity: 1, scale: 1 } : {}}
            // It falls, so it speeds up until it hits.
            transition={
              reducedMotion
                ? { duration: 0.15, scale: { duration: 0 } }
                : { duration: 0.22, ease: [0.55, 0, 1, 0.45] }
            }
            onAnimationComplete={() => setLanded((count) => count + 1)}
            className="absolute right-4 bottom-4 origin-bottom-right"
          >
            <p className="-rotate-12 rounded-xl border-4 border-destructive px-3 py-1 text-2xl font-bold text-destructive">
              Paid
            </p>
          </motion.div>
        </div>
      </ImpactShake>
      <Button size="sm" variant="outline" onClick={() => setRound(round + 1)}>
        Play again
      </Button>
    </div>
  );
}
