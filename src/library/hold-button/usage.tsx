import { HoldButton } from "./hold-button";

export function DeleteProject({ onDelete }: { onDelete: () => void }) {
  return (
    <HoldButton onHold={onDelete} doneLabel="Deleted">
      Hold to delete
    </HoldButton>
  );
}
