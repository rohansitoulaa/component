import { CopyButton } from "./copy-button";

export default function Demo() {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-background p-2 pl-4">
      <code className="font-mono text-sm">HARVEST-2741</code>
      <CopyButton value="HARVEST-2741">Copy code</CopyButton>
    </div>
  );
}
