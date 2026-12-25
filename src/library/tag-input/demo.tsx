import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { TagInput } from "./tag-input";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <TagInput
      {...props}
      label="Ingredients to avoid"
      placeholder="Peanuts"
      defaultValue={["Peanuts", "Shellfish"]}
      hint="Enter adds one"
      className="max-w-xs"
    />
  );
}
