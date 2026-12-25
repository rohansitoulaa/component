import { TextArea } from "./text-area";

export function DeliveryNote() {
  return (
    <TextArea
      name="note"
      label="Note for the driver"
      placeholder="Gate code, where to leave it"
      maxLength={240}
      showCount
    />
  );
}
