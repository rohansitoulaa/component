import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Select } from "./select";

const rooms = [
  { value: "garden", label: "Garden room" },
  { value: "lake", label: "Lake view" },
  { value: "loft", label: "Loft with a skylight" },
  { value: "family", label: "Family room" },
  { value: "studio", label: "Studio" },
  { value: "cabin", label: "Cabin by the river", disabled: true },
];

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <Select
      {...props}
      label="Room"
      options={rooms}
      defaultValue="lake"
      className="max-w-xs"
    />
  );
}
