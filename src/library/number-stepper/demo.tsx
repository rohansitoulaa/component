import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { NumberStepper } from "./number-stepper";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <NumberStepper
      {...props}
      label="Guests"
      defaultValue={8}
      min={1}
      hint={`Up to ${props.max}`}
    />
  );
}
