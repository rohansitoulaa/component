import { InlineConfirmButton } from "./inline-confirm-button";

export function DeleteNote({ onDelete }: { onDelete: () => void }) {
  return (
    <InlineConfirmButton confirmLabel="Delete note" onConfirm={onDelete}>
      Delete
    </InlineConfirmButton>
  );
}
