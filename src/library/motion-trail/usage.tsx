"use client";

import { motion } from "motion/react";
import { MotionTrail } from "./motion-trail";

export function Serve({ served }: { served: boolean }) {
  return (
    <MotionTrail className="h-20 w-80">
      <motion.div
        animate={{ x: served ? 280 : 0 }}
        className="size-10 rounded-full bg-primary"
      />
    </MotionTrail>
  );
}
