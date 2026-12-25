"use client";

import { SlideToConfirm } from "./slide-to-confirm";

export default function Demo() {
  return (
    <SlideToConfirm
      label="Slide to pay $48.60"
      doneLabel="Paid"
      resetAfter={2500}
      onConfirm={() => new Promise((resolve) => setTimeout(resolve, 1400))}
    />
  );
}
