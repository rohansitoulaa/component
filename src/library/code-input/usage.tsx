"use client";

import { useState } from "react";
import { CodeInput } from "./code-input";

export function VerifyPhone({
  check,
}: {
  check: (code: string) => Promise<boolean>;
}) {
  const [state, setState] = useState<"typing" | "wrong" | "right">("typing");

  return (
    <CodeInput
      name="code"
      label="Code from the text message"
      error={state === "wrong" ? "That code didn't match" : undefined}
      confirmed={state === "right"}
      onValueChange={() => setState("typing")}
      onComplete={async (code) =>
        setState((await check(code)) ? "right" : "wrong")
      }
    />
  );
}
