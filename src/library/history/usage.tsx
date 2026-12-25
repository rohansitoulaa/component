"use client";

import { History, type HistoryEntry } from "./history";

export function TicketHistory({
  ticketId,
  entries,
  isClosed,
}: {
  ticketId: string;
  entries: HistoryEntry[];
  isClosed: boolean;
}) {
  return (
    <History
      label="What happened so far"
      entries={entries}
      action={`/api/tickets/${ticketId}/history`}
      onAdd={async (text) => {
        const response = await fetch(`/api/tickets/${ticketId}/history`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        });
        if (!response.ok) throw new Error("Not saved");
        // The saved entry, with its id, time and name.
        return (await response.json()) as HistoryEntry;
      }}
      closedText={isClosed && "This ticket is closed. Open it again to write."}
    />
  );
}
