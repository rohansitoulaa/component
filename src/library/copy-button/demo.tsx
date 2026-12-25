import type { DemoProps } from "@/registry/define";
import { CopyButton } from "./copy-button";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-background p-2 pl-4">
      <code className="font-mono text-sm">HARVEST-2741</code>
      <CopyButton {...props} value="HARVEST-2741">
        Copy code
      </CopyButton>
    </div>
  );
}
