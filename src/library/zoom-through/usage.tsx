"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import { ZoomThrough } from "./zoom-through";

const stops = [
  { name: "The house", x: 62, y: 40 },
  { name: "The kitchen", x: 30, y: 55 },
];

export function HouseTour() {
  const [stop, setStop] = useState(0);
  const { name, x, y } = stops[stop];
  return (
    <>
      <ZoomThrough scene={stop} x={x} y={y} className="h-96 rounded-xl">
        <h2 className="p-8 text-4xl font-bold">{name}</h2>
      </ZoomThrough>
      <Button onClick={() => setStop(1 - stop)}>
        {stop === 0 ? "Go inside" : "Step out"}
      </Button>
    </>
  );
}
