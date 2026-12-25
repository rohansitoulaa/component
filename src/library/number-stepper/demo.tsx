import { NumberStepper } from "./number-stepper";

export default function Demo() {
  return (
    <NumberStepper
      label="Guests"
      defaultValue={8}
      min={1}
      max={120}
      hint="Up to 120"
    />
  );
}
