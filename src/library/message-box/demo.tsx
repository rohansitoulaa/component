"use client";

import { useState } from "react";
import { conversation, customer, draft } from "@/lib/smeech";
import {
  MessageThread,
  type MessageState,
  type ThreadEntry,
} from "@/library/message-thread/message-thread";
import type { DemoProps } from "@/registry/define";
import { MessageBox, type OutgoingMessage } from "./message-box";
import type meta from "./meta";

type Props = DemoProps<typeof meta>;

const wait = (time: number) => new Promise((done) => setTimeout(done, time));

const start = conversation
  .slice(-4)
  .map((each): ThreadEntry =>
    each.kind === "message" && each.from === "business"
      ? { ...each, state: "delivered" }
      : (each as ThreadEntry),
  );

function Talk({ draft: hasDraft, offline, answer, sendWith }: Props) {
  const [entries, setEntries] = useState(start);
  const add = (entry: ThreadEntry) => setEntries((all) => [...all, entry]);
  const time = { day: "Today", time: "10:20", dateTime: "2027-10-05T10:20" };

  async function send(message: OutgoingMessage) {
    if (!offline) {
      await wait(500);
      if (answer === "refuses it") {
        return { problem: "The text service is down." };
      }
      if (answer === "doesn't answer") throw new Error("No answer");
    }
    add(toEntry(message, offline ? "waiting" : "sent"));
  }

  const toEntry = (
    { id, text, files, draftId, wasChanged }: OutgoingMessage,
    state: MessageState,
    reason?: string,
  ): ThreadEntry => ({
    ...time,
    id,
    kind: "message",
    from: "business",
    writer: draftId
      ? { kind: "assistant" }
      : { kind: "person", name: "Hattie" },
    sentBy: draftId && "Hattie",
    wasChanged,
    text,
    files: files.map(({ name }) => ({ name })),
    state,
    reason,
  });

  return (
    <MessageThread
      customerName={customer.name}
      entries={entries}
      onCancel={async (id) =>
        setEntries((all) => all.filter((each) => each.id !== id))
      }
    >
      <MessageBox
        conversationId="imogen"
        recipientName={customer.firstName}
        draft={hasDraft ? draft : undefined}
        offline={offline}
        sendWith={sendWith}
        accept="image/*,.pdf"
        maxFileSize={5 * 1024 * 1024}
        onSend={send}
        onNote={async ({ id, text }) => {
          await wait(300);
          add({
            ...time,
            id,
            kind: "note",
            writer: { kind: "person", name: "Hattie" },
            text,
          });
        }}
        onUnsettled={({ message, state, reason }) =>
          add(toEntry(message, state, reason))
        }
        onCheck={async () => {
          await wait(900);
          return "failed";
        }}
        onUpload={async (file, { signal, onProgress }) => {
          for (let part = 1; part <= 10; part++) {
            await wait(120);
            signal.throwIfAborted();
            onProgress(part / 10);
          }
          return file.name;
        }}
      />
    </MessageThread>
  );
}

export default function Demo(props: Props) {
  return (
    <div className="h-svh max-h-180">
      <Talk key={Object.values(props).join()} {...props} />
    </div>
  );
}
