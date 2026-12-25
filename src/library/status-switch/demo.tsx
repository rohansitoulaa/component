"use client";

import { StatusSwitch } from "./status-switch";

export default function Demo() {
  return (
    <StatusSwitch
      label="Online orders"
      defaultChecked
      onCheckedChange={() => new Promise((done) => setTimeout(done, 900))}
    />
  );
}
