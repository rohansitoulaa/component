"use client";

import { useState } from "react";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { TextField } from "./text-field";

export default function Demo(props: DemoProps<typeof meta>) {
  const [error, setError] = useState<string>();

  return (
    <TextField
      {...props}
      type="email"
      label="Email"
      placeholder="maya@riverside.studio"
      hint="Press Enter to check it"
      autoComplete="off"
      startIcon={<Envelope />}
      error={error}
      onChange={() => setError(undefined)}
      onKeyDown={(event) => {
        if (event.key !== "Enter") return;
        const { value } = event.currentTarget;
        const valid = /^\S+@\S+\.\S+$/.test(value);
        setError(
          valid ? undefined : "Enter an address like maya@riverside.studio",
        );
      }}
      className="max-w-xs"
    />
  );
}

function Envelope() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
      <path d="m3 6 7 5 7-5" />
    </svg>
  );
}
