"use client";

import { useState } from "react";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { CodeInput } from "./code-input";

const codes = { 4: "4189", 6: "418902" };

export default function Demo({ length }: DemoProps<typeof meta>) {
  const digits = length === "4" ? 4 : 6;
  // Changing the length starts over.
  return <Verify key={digits} digits={digits} />;
}

function Verify({ digits }: { digits: 4 | 6 }) {
  const [state, setState] = useState<"typing" | "wrong" | "right">("typing");

  return (
    <CodeInput
      label="Code from the text message"
      length={digits}
      hint={`Try ${codes[digits]}, or any other code`}
      autoComplete="off"
      error={state === "wrong" ? "That code didn't match" : undefined}
      confirmed={state === "right"}
      confirmedLabel="Phone number confirmed"
      onValueChange={() => setState("typing")}
      onComplete={(code) =>
        setState(code === codes[digits] ? "right" : "wrong")
      }
      className="w-fit max-w-full"
    />
  );
}
