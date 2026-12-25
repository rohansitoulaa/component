import { NumberStepper } from "./number-stepper";

export function GuestsField() {
  return (
    <NumberStepper
      name="guests"
      label="Guests"
      defaultValue={2}
      min={1}
      max={12}
    />
  );
}
