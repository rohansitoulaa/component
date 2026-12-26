"use client";

import { useState } from "react";
import { conversation, customer, type Talk } from "@/lib/smeech";
import type { DemoProps } from "@/registry/define";
import {
  MessageThread,
  type MessageState,
  type ThreadEntry,
} from "./message-thread";
import type meta from "./meta";

type Props = DemoProps<typeof meta>;

const reasons: { [state in MessageState]?: string } = {
  failed: "The text service is down.",
  returned: "Her phone may be off.",
};

/** The story, with the last one of ours in this state. */
function tell(talk: readonly Talk[], state: MessageState): ThreadEntry[] {
  const last = talk.findLastIndex(
    (each) => each.kind === "message" && each.from === "business",
  );
  return talk.map((each, index): ThreadEntry => {
    if (each.kind === "event") {
      return {
        ...each,
        action: (
          <a
            href="#call"
            className="rounded-sm font-semibold text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Listen or read
          </a>
        ),
      };
    }
    if (each.kind !== "message" || each.from !== "business") return each;
    return index === last
      ? { ...each, state, reason: reasons[state] }
      : { ...each, state: "delivered" };
  });
}

const weeks = [
  "Is Wilf still coming at nine?",
  "He is. He’s just past the bridge.",
  "The key is under the blue pot.",
  "Found it. Which room?",
  "The front one. Mind the cat.",
  "The cat is on the sheets.",
  "She likes sheets.",
  "Done. The bird guard is loose, I’ve tied it for now.",
];

/** A sweep every week, the oldest first. */
const long: ThreadEntry[] = Array.from({ length: 160 }, (_, index) => {
  const date = new Date(Date.UTC(2027, 4, 17 + 7 * Math.floor(index / 8)));
  const time = `09:${String(10 + (index % 8) * 5).padStart(2, "0")}`;
  const base = {
    id: `long-${index}`,
    day: date.toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    }),
    time,
    dateTime: `${date.toISOString().slice(0, 10)}T${time}`,
    text: weeks[index % 8],
  };
  return index % 2
    ? {
        ...base,
        kind: "message",
        from: "business",
        writer: { kind: "person", name: "Hattie" },
        state: "delivered",
      }
    : { ...base, kind: "message", from: "customer" };
});

function getEntries(story: Props["story"], state: MessageState) {
  if (story === "only the assistant") {
    return tell(conversation.slice(0, 4), state);
  }
  if (story === "one word") {
    return tell(
      [
        { ...conversation[1], text: "Tomorrow?" },
        { ...conversation[2], text: "Yes", files: undefined } as Talk,
      ],
      state,
    );
  }
  if (story === "a long one") {
    return [...long.slice(-40), ...tell(conversation, state)];
  }
  return tell(conversation, state);
}

const wait = (time: number) => new Promise((done) => setTimeout(done, time));

function Thread({ story, state }: Pick<Props, "story" | "state">) {
  const [entries, setEntries] = useState(() => getEntries(story, state));
  const loaded = entries.filter(({ id }) => id.startsWith("long-")).length;

  const change = (id: string, next: MessageState) =>
    setEntries((all) =>
      all.map((each) =>
        each.id === id && each.kind === "message" && each.from === "business"
          ? { ...each, state: next, reason: undefined }
          : each,
      ),
    );

  /** As long as it might take, and then she answers. */
  async function deliver(id: string) {
    await wait(900);
    change(id, "sent");
    wait(900).then(async () => {
      change(id, "delivered");
      if (id !== "black") return;
      await wait(2200);
      setEntries((all) => [
        ...all,
        {
          id: "spaniel",
          kind: "message",
          from: "customer",
          day: "Today",
          time: "10:21",
          dateTime: "2027-10-05T10:21",
          text: "He’s a black dog. Nobody will know.",
        },
      ]);
    });
  }

  return (
    <MessageThread
      customerName={customer.name}
      entries={entries}
      hasOlder={story === "a long one" && loaded < long.length}
      onOlder={async () => {
        await wait(700);
        setEntries((all) => [
          ...long.slice(-loaded - 40, long.length - loaded),
          ...all,
        ]);
      }}
      onRetry={deliver}
      onCheck={async (id) => {
        await wait(900);
        change(id, "delivered");
      }}
      onCancel={async (id) =>
        setEntries((all) => all.filter((each) => each.id !== id))
      }
    />
  );
}

export default function Demo({ story, state, loading }: Props) {
  return (
    <div className="h-svh">
      {loading ? (
        <MessageThread customerName={customer.name} entries={[]} loading />
      ) : (
        <Thread key={`${story} ${state}`} story={story} state={state} />
      )}
    </div>
  );
}
