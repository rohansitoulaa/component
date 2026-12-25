"use client";

import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { StatusSwitch } from "./status-switch";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <StatusSwitch
      {...props}
      label="Online orders"
      defaultChecked
      onCheckedChange={() => new Promise((done) => setTimeout(done, 900))}
    />
  );
}
