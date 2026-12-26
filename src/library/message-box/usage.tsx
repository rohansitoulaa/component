"use client";

import { useState } from "react";
import {
  MessageBox,
  type KeptWriting,
  type MessageDraft,
  type MessageReader,
  type OutgoingMessage,
  type UnsettledMessage,
} from "./message-box";
import {
  MessageThread,
  type ThreadEntry,
} from "@/library/message-thread/message-thread";

type Customer = {
  id: string;
  firstName: string;
  entries: ThreadEntry[];
  draft?: MessageDraft;
  /** What you kept for them, on your server or in this browser. */
  kept?: Partial<Record<MessageReader, KeptWriting>>;
};

/** What went wrong, as the thread shows it. `me` is whoever is signed in. */
function toEntry(one: UnsettledMessage, me: string): ThreadEntry {
  const { message, reader, state, reason } = one;
  const { id, text, draftId, wasChanged } = message;
  const files = message.files.map(({ name }) => ({ name }));
  const base = { id, text, files, state, reason, day: "Today", time: "Now" };
  if (reader === "team") {
    return { ...base, kind: "note", writer: { kind: "person", name: me } };
  }
  return {
    ...base,
    kind: "message",
    from: "business",
    writer: draftId ? { kind: "assistant" } : { kind: "person", name: me },
    sentBy: draftId && me,
    wasChanged,
  };
}

const wentWrong = (entry: ThreadEntry) =>
  "state" in entry && (entry.state === "failed" || entry.state === "unknown");

export function Talks({
  customers: first,
  me,
}: {
  customers: Customer[];
  me: string;
}) {
  const [customers, setCustomers] = useState(first);
  const [openId, setOpenId] = useState(first[0].id);
  /** What the box handed over, by id, for another try. */
  const [unsettled, setUnsettled] = useState<Record<string, UnsettledMessage>>(
    {},
  );
  const open = customers.find(({ id }) => id === openId)!;

  const change = (id: string, next: (customer: Customer) => Customer) =>
    setCustomers((all) =>
      all.map((each) => (each.id === id ? next(each) : each)),
    );

  /** Adds it, or takes the place of the one with the same id. */
  const put = (customerId: string, entry: ThreadEntry) =>
    change(customerId, (customer) => ({
      ...customer,
      entries: customer.entries.some(({ id }) => id === entry.id)
        ? customer.entries.map((each) => (each.id === entry.id ? entry : each))
        : [...customer.entries, entry],
    }));

  const urlOf = (customerId: string, reader: MessageReader) =>
    `/api/customers/${customerId}/${reader === "team" ? "notes" : "texts"}`;

  /** The server sends each id once, and gives back the entry for the thread. */
  async function send(message: OutgoingMessage, reader: MessageReader) {
    const { conversationId } = message;
    const response = await fetch(urlOf(conversationId, reader), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(message),
      signal: AbortSignal.timeout(15_000),
    });
    // The server looked at it and said no, so nothing went out.
    if (response.status === 422) {
      const { problem } = await response.json();
      return { problem };
    }
    // Anything else: nobody knows, and the box says so.
    if (!response.ok) throw new Error("No answer");
    put(conversationId, await response.json());
  }

  /** Asks about one with an id. Not found means that it never went out. */
  async function ask(id: string, reader: MessageReader) {
    const response = await fetch(`${urlOf(open.id, reader)}/${id}`);
    if (response.status === 404) return "failed" as const;
    if (!response.ok) throw new Error("No answer");
    put(open.id, await response.json());
    return "sent" as const;
  }

  const find = (id: string) => open.entries.find((each) => each.id === id)!;
  const readerOf = ({ kind }: ThreadEntry) =>
    kind === "note" ? "team" : "customer";

  return (
    <div className="grid h-dvh grid-cols-[10rem_minmax(0,1fr)]">
      <ul className="border-e border-border p-2">
        {customers.map(({ id, firstName, entries }) => (
          <li key={id}>
            <button
              type="button"
              aria-current={id === openId || undefined}
              onClick={() => setOpenId(id)}
              className="w-full cursor-pointer rounded-lg px-3 py-2 text-start hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring aria-current:font-semibold"
            >
              {firstName}
              {entries.some(wentWrong) && (
                <span className="block text-sm font-normal text-destructive">
                  Something didn’t go
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      <MessageThread
        key={open.id}
        customerName={open.firstName}
        entries={open.entries}
        onCheck={async (id) => {
          const entry = find(id);
          if ((await ask(id, readerOf(entry))) === "failed") {
            put(open.id, { ...entry, state: "failed" } as ThreadEntry);
          }
        }}
        onRetry={async (id) => {
          const { conversationId, message, reader } = unsettled[id];
          const refusal = await send(message, reader);
          if (refusal) {
            const reason = refusal.problem;
            const again = {
              ...unsettled[id],
              state: "failed",
              reason,
            } as const;
            put(conversationId, toEntry(again, me));
          }
        }}
      >
        <MessageBox
          conversationId={open.id}
          recipientName={open.firstName}
          draft={open.draft}
          defaultKept={open.kept}
          onKeep={(kept, reader, id) =>
            change(id, (customer) => ({
              ...customer,
              kept: { ...customer.kept, [reader]: kept },
            }))
          }
          onSend={(message) => send(message, "customer")}
          onNote={(note) => send(note, "team")}
          onCheck={ask}
          onUnsettled={(one) => {
            setUnsettled((all) => ({ ...all, [one.message.id]: one }));
            put(one.conversationId, toEntry(one, me));
          }}
        />
      </MessageThread>
    </div>
  );
}
