import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { SegmentedControl } from "./segmented-control";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <SegmentedControl
      {...props}
      label="Calendar view"
      defaultValue="week"
      options={[
        { value: "day", label: "Day" },
        { value: "week", label: "Week" },
        { value: "month", label: "Month" },
      ]}
    />
  );
}
