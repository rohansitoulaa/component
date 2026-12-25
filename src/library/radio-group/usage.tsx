import { RadioGroup } from "./radio-group";

const speeds = [
  { value: "standard", label: "Standard", hint: "Thursday, free" },
  { value: "express", label: "Express", hint: "Tomorrow, $9" },
];

export function DeliveryField() {
  return (
    <RadioGroup
      name="delivery"
      label="Delivery"
      options={speeds}
      defaultValue="standard"
    />
  );
}
