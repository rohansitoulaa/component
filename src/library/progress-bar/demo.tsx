import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { ProgressBar } from "./progress-bar";

export default function Demo({ value, size, known }: DemoProps<typeof meta>) {
  return (
    <ProgressBar
      className="max-w-sm"
      size={size}
      label={known ? "Sending the wedding photos" : "Looking for the album"}
      value={known ? value : undefined}
      max={48}
      formatValue={(done, all) => `${done} of ${all}`}
      detail={known ? "The dancing goes last" : undefined}
    />
  );
}
