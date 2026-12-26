"use client";

import { useState } from "react";
import {
  MessageThread,
  type MessageState,
  type ThreadEntry,
} from "./message-thread";

type Customer = { id: string; name?: string; phone: string };
type Page = { entries: ThreadEntry[]; hasOlder: boolean };

export function CustomerThread({
  customer,
  first,
}: {
  customer: Customer;
  first: Page;
}) {
  const [{ entries, hasOlder }, setPage] = useState(first);
  const url = `/api/customers/${customer.id}/messages`;

  function change(id: string, state: MessageState, reason?: string) {
    setPage((page) => ({
      ...page,
      entries: page.entries.map((entry) =>
        entry.id === id && entry.kind === "message" && entry.from === "business"
          ? { ...entry, state, reason }
          : entry,
      ),
    }));
  }

  /** The server knows the id, so the same text never goes out twice. */
  async function ask(id: string, method: "GET" | "POST") {
    const response = await fetch(`${url}/${id}/delivery`, { method });
    // No usable answer: the thread says that nobody knows.
    if (!response.ok) throw new Error("No answer");
    const { state, reason } = await response.json();
    change(id, state, reason);
  }

  return (
    <div className="h-dvh">
      <MessageThread
        key={customer.id}
        customerName={customer.name ?? customer.phone}
        entries={entries}
        hasOlder={hasOlder}
        onOlder={async () => {
          const response = await fetch(`${url}?before=${entries[0].id}`);
          if (!response.ok) throw new Error("Not loaded");
          const older: Page = await response.json();
          setPage((page) => ({
            entries: [...older.entries, ...page.entries],
            hasOlder: older.hasOlder,
          }));
        }}
        onRetry={(id) => ask(id, "POST")}
        onCheck={(id) => ask(id, "GET")}
      />
    </div>
  );
}
