"use client";

import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { UndoButton } from "./undo-button";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <UndoButton {...props} doneLabel="Archived" onCommit={() => {}}>
      Archive
    </UndoButton>
  );
}
