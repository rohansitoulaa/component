"use client";

import { MessageBox, type MessageDraft } from "./message-box";

type Customer = { id: string; firstName: string };

export function CustomerBox({
  customer,
  draft,
  onSent,
}: {
  customer: Customer;
  draft?: MessageDraft;
  /** Loads the thread again. */
  onSent: () => Promise<void>;
}) {
  const url = `/api/customers/${customer.id}`;

  async function post(path: string, body: unknown) {
    const response = await fetch(`${url}/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    });
    // The server looked at it and said no, so nothing went out.
    if (response.status === 422) {
      const { problem } = await response.json();
      return { problem };
    }
    // Anything else: nobody knows, and the box says so.
    if (!response.ok) throw new Error("No answer");
    await onSent().catch(() => {});
  }

  return (
    <MessageBox
      key={customer.id}
      recipientName={customer.firstName}
      draft={draft}
      onSend={(message) => post("texts", message)}
      onNote={(note) => post("notes", note)}
      onCheck={async (id, reader) => {
        const path = reader === "team" ? "notes" : "texts";
        const response = await fetch(`${url}/${path}/${id}`);
        if (response.status === 404) return "failed";
        if (!response.ok) throw new Error("No answer");
        await onSent();
        return "sent";
      }}
    />
  );
}
