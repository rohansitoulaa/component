"use client";

import { Button } from "@/library/button/button";
import { Menu } from "./menu";

export function InvoiceMenu({
  id,
  onDuplicate,
  onVoid,
}: {
  id: string;
  onDuplicate: () => void;
  onVoid: () => void;
}) {
  return (
    <Menu
      align="end"
      trigger={<Button variant="ghost">Invoice {id}</Button>}
      items={[
        { label: "Open as PDF", href: `/invoices/${id}.pdf` },
        { label: "Make a copy", onSelect: onDuplicate },
        { group: [{ label: "Void", destructive: true, onSelect: onVoid }] },
      ]}
    />
  );
}
