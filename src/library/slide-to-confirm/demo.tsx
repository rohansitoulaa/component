"use client";

import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { SlideToConfirm } from "./slide-to-confirm";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <SlideToConfirm
      {...props}
      label="Slide to pay $48.60"
      doneLabel="Paid"
      onConfirm={() => new Promise((resolve) => setTimeout(resolve, 1400))}
    />
  );
}
