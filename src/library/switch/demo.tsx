"use client";

import { useId } from "react";
import { Switch } from "./switch";

export default function Demo() {
  const id = useId();
  return (
    <div className="flex items-center gap-4">
      <label htmlFor={id} className="text-sm font-medium">
        Email me the receipt
      </label>
      <Switch id={id} defaultChecked />
    </div>
  );
}
