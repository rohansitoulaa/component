"use client";

import { useState } from "react";
import { UndoButton } from "./undo-button";

type Thread = { id: string; subject: string };

export function OpenThread({
  thread,
  archive,
}: {
  thread: Thread;
  archive: (id: string) => void;
}) {
  // The key gives every thread its own button, and its own undo.
  return <ArchiveThread key={thread.id} thread={thread} archive={archive} />;
}

function ArchiveThread({
  thread,
  archive,
}: {
  thread: Thread;
  archive: (id: string) => void;
}) {
  const [faded, setFaded] = useState(false);

  return (
    <div className={faded ? "opacity-50" : ""}>
      <h2>{thread.subject}</h2>
      <UndoButton
        doneLabel="Archived"
        onStart={() => setFaded(true)}
        onUndo={() => setFaded(false)}
        onCommit={() => archive(thread.id)}
      >
        Archive
      </UndoButton>
    </div>
  );
}
