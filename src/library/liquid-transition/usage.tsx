"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import { LiquidTransition } from "./liquid-transition";

const juices = ["Blood orange", "Green apple", "Beetroot"];

export function JuiceMenu() {
  const [juice, setJuice] = useState(0);
  return (
    <>
      <LiquidTransition scene={juice} className="h-96 rounded-xl">
        <h2 className="p-8 text-4xl font-bold">{juices[juice]}</h2>
      </LiquidTransition>
      <Button onClick={() => setJuice((juice + 1) % juices.length)}>
        Next juice
      </Button>
    </>
  );
}
