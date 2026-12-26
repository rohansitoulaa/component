import { TimePicker } from "./time-picker";

export function CollectionTime() {
  return (
    <TimePicker
      name="collection"
      label="Collect at"
      min="09:00"
      max="17:30"
      step={15}
      required
    />
  );
}
