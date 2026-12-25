import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { RadioGroup } from "./radio-group";

const speeds = [
  { value: "standard", label: "Standard", hint: "Thursday, free" },
  { value: "express", label: "Express", hint: "Tomorrow, $9" },
  { value: "pickup", label: "Pick up in store", hint: "Ready in 2 hours" },
];

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <RadioGroup
      {...props}
      label="Delivery"
      options={speeds}
      defaultValue="standard"
    />
  );
}
