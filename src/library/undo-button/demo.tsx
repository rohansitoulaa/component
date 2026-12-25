"use client";

import { UndoButton } from "./undo-button";

export default function Demo() {
  return (
    <UndoButton doneLabel="Archived" resetAfter={1500} onCommit={() => {}}>
      Archive
    </UndoButton>
  );
}
