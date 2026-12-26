"use client";

import type { ComponentProps } from "react";
import { StayCost } from "@/library/stay-cost/stay-cost";
import { sayCostLine } from "../../lib/words";

/** The sum in the words of lib/words.ts. A page on the server can't hand the
    function over, so it is put in here. */
export function Bill(props: ComponentProps<typeof StayCost>) {
  return <StayCost getLineText={sayCostLine} {...props} />;
}
