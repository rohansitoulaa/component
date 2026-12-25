import { IconButton } from "./icon-button";

export function AddRow({ onAdd }: { onAdd: () => void }) {
  return (
    <IconButton label="Add row" variant="outline" onClick={onAdd}>
      <svg viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.5">
        <path d="M10 4v12M4 10h12" />
      </svg>
    </IconButton>
  );
}
