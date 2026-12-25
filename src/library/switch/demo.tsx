"use client";

import { useId } from "react";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Switch } from "./switch";

export default function Demo(props: DemoProps<typeof meta>) {
  const id = useId();
  return (
    <div className="flex items-center gap-4">
      <label htmlFor={id} className="text-sm font-medium">
        Email me the receipt
      </label>
      <Switch {...props} id={id} defaultChecked />
    </div>
  );
}
