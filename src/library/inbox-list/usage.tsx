"use client";

import { InboxList } from "./inbox-list";

type Message = {
  id: string;
  subject: string;
  body: string;
  from: string;
  sentAt: string;
  readAt?: string;
  isUrgent: boolean;
};

const clock = new Intl.DateTimeFormat("en", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Europe/London",
});

export function Messages({ messages }: { messages: Message[] }) {
  return (
    <InboxList
      label="Since you were last here"
      items={messages.map((message) => ({
        id: message.id,
        title: message.subject,
        text: message.body,
        time: clock.format(new Date(message.sentAt)),
        dateTime: message.sentAt,
        detail: message.from,
        href: `/messages/${message.id}`,
        isRead: message.readAt !== undefined,
        isLead: message.isUrgent,
      }))}
      onRead={async (id) => {
        const response = await fetch(`/api/messages/${id}/read`, {
          method: "POST",
        });
        // A failure gives the row its paper back.
        if (!response.ok) throw new Error("Not saved");
      }}
      allReadText="That’s all of it."
    />
  );
}
