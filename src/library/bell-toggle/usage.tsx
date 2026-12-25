import { BellToggle } from "./bell-toggle";

export function RestockAlert({ save }: { save: (on: boolean) => void }) {
  return (
    <BellToggle
      offLabel="Tell me when it's back"
      onLabel="You're on the list"
      onPressedChange={save}
    />
  );
}
