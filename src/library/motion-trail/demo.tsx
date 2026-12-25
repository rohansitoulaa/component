"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { MotionTrail } from "./motion-trail";

export default function Demo(props: DemoProps<typeof meta>) {
  const [flights, setFlights] = useState(0);
  const sky = useRef<HTMLDivElement>(null);
  const seen = useInView(sky, { once: true, amount: 0.6 });
  const reducedMotion = useReducedMotion();
  // It starts on the left, and every flight goes to the other side.
  const right = (flights + (seen ? 1 : 0)) % 2 === 1;
  return (
    <div className="flex max-w-full flex-col items-center gap-3">
      <MotionTrail {...props} ref={sky} className="h-28 w-64 max-w-full">
        <motion.div
          className="absolute top-7 left-1/2 -ml-7 w-14"
          initial={false}
          animate={{
            x: right ? 92 : -92,
            y: right ? -16 : 20,
            rotate: right ? 0 : -8,
            scaleX: right ? 1 : -1,
          }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : {
                  type: "spring",
                  duration: 0.9,
                  bounce: 0.25,
                  scaleX: { duration: 0.12 },
                }
          }
        >
          <svg role="img" aria-label="A paper plane" viewBox="0 0 56 48">
            <path fill="var(--primary)" d="M2 22 54 2 40 44 24 31z" />
            <path
              fill="color-mix(in oklab, var(--primary) 60%, var(--foreground))"
              d="M24 31 54 2 20 27l2 17z"
            />
          </svg>
        </motion.div>
      </MotionTrail>
      <Button
        size="sm"
        variant="outline"
        onClick={() => setFlights(flights + 1)}
      >
        Play again
      </Button>
    </div>
  );
}
