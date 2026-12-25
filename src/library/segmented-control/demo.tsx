import { SegmentedControl } from "./segmented-control";

export default function Demo() {
  return (
    <SegmentedControl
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
