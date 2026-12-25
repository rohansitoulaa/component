"use client";

import { useState } from "react";
import { NotificationCard, type Notification } from "./notification-card";

type InboxProps = {
  messages: Notification[];
  markRead: (ids: string[]) => void;
};

export function Inbox({ messages, markRead }: InboxProps) {
  const [items, setItems] = useState(messages);

  return (
    <NotificationCard
      title="Today"
      items={items}
      onDismiss={(ids) => {
        setItems((all) => all.filter(({ id }) => !ids.includes(id)));
        markRead(ids);
      }}
    />
  );
}
