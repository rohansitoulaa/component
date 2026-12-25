"use client";

import { Button } from "@/library/button/button";
import { Drawer } from "./drawer";

export function OrderDetails({
  number,
  lines,
}: {
  number: string;
  lines: { id: string; name: string }[];
}) {
  return (
    <Drawer
      trigger={<Button variant="outline">See the order</Button>}
      title={`Order ${number}`}
      side="right"
    >
      <ul>
        {lines.map(({ id, name }) => (
          <li key={id}>{name}</li>
        ))}
      </ul>
    </Drawer>
  );
}
