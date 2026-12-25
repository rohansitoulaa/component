"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import { Burst } from "./burst";

export function SaveSeat() {
  const [saves, setSaves] = useState(0);
  return (
    <Burst trigger="manual" replay={saves} className="w-fit">
      <Button onClick={() => setSaves(saves + 1)}>Save my seat</Button>
    </Burst>
  );
}
