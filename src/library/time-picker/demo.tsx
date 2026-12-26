import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { TimePicker } from "./time-picker";

const taken = ["19:00", "20:00"];

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <TimePicker
      {...props}
      label="Table at"
      hint="The kitchen is open until ten."
      min="17:00"
      max="22:00"
      isTaken={(time) => taken.includes(time)}
      defaultValue="18:00"
      className="max-w-xs"
    />
  );
}
