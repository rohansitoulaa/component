"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import { MaskTransition } from "./mask-transition";

export function DayAndNight() {
  const [night, setNight] = useState(false);
  return (
    <>
      <MaskTransition
        scene={night ? "night" : "day"}
        direction={night ? "forward" : "back"}
        from="press"
        className="h-96 rounded-xl"
      >
        <h2 className="p-8 text-4xl font-bold">
          {night ? "Open until two" : "Breakfast from seven"}
        </h2>
      </MaskTransition>
      <Button onClick={() => setNight(!night)}>
        {night ? "See the day" : "See the night"}
      </Button>
    </>
  );
}
