"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import { KineticText } from "./kinetic-text";
import type meta from "./meta";

const acts = ["Somersault", "High wire", "Cannonball"];

export default function Demo(props: DemoProps<typeof meta>) {
  const [act, setAct] = useState(0);
  return (
    <div className="flex max-w-full flex-col items-center gap-4 text-center">
      <KineticText
        {...props}
        // Plays again when a setting changes. New words do so by themselves.
        key={Object.values(props).join(" ")}
        text={acts[act]}
        className="text-4xl font-bold tracking-tight sm:text-5xl"
      />
      <Button
        size="sm"
        variant="outline"
        onClick={() => setAct((act + 1) % acts.length)}
      >
        Next act
      </Button>
    </div>
  );
}
