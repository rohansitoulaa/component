import type { DemoProps } from "@/registry/define";
import { ChoiceChips } from "./choice-chips";
import type meta from "./meta";

const jobs = [
  { value: "lawn", label: "Lawn and edges" },
  { value: "hedges", label: "Hedges" },
  { value: "planting", label: "Planting" },
  { value: "patio", label: "Patio wash" },
  { value: "trees", label: "Tree work" },
  { value: "clear-out", label: "Clear-out" },
];

export default function Demo({ multiple, radius }: DemoProps<typeof meta>) {
  return (
    <ChoiceChips
      // Starts again when the mode changes.
      key={String(multiple)}
      label="What does the garden need?"
      hint={multiple ? "Choose up to three." : undefined}
      multiple={multiple}
      radius={radius}
      max={3}
      defaultValue={["hedges"]}
      options={jobs}
      className="max-w-96"
    />
  );
}
