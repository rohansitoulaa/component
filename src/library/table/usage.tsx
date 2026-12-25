"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import { Table } from "./table";

type Invoice = { id: string; customer: string; due: string; total: number };

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function Invoices({
  invoices,
  onRemind,
}: {
  /** Undefined until they are there. */
  invoices?: Invoice[];
  onRemind: (ids: string[]) => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  // One that was paid in the meantime gets no reminder.
  const chosen = picked.filter((id) =>
    invoices?.some((each) => each.id === id),
  );

  return (
    <Table
      label="Unpaid invoices"
      columns={[
        { key: "customer", header: "Customer", sortBy: true },
        { key: "due", header: "Due", sortBy: true, width: "8rem" },
        {
          key: "total",
          header: "Total",
          numeric: true,
          sortBy: true,
          width: "8rem",
          cell: ({ total }) => dollars.format(total),
        },
      ]}
      rows={invoices ?? []}
      state={invoices ? undefined : "loading"}
      getRowId={({ id }) => id}
      getRowLabel={({ customer }) => customer}
      defaultSort={{ key: "due", direction: "ascending" }}
      selected={chosen}
      onSelectedChange={setPicked}
      chosenActions={(ids) => (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            onRemind(ids);
            setPicked([]);
          }}
        >
          Send a reminder
        </Button>
      )}
      rowAction={({ id }) => <a href={`/invoices/${id}`}>Open</a>}
      empty="Everything is paid."
    />
  );
}
