"use client";

import type { DemoProps } from "@/registry/define";
import { InlineConfirmButton } from "./inline-confirm-button";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <InlineConfirmButton {...props} onConfirm={() => {}}>
      Delete
    </InlineConfirmButton>
  );
}
