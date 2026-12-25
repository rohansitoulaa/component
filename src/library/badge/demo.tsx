import type { DemoProps } from "@/registry/define";
import { Badge } from "./badge";
import type meta from "./meta";

const parcels = [
  { what: "Seeds for the balcony", state: "Packed", tone: "neutral" },
  { what: "Birthday kite", state: "Leaves tonight", tone: "info" },
  { what: "Reading glasses", state: "At your door", tone: "success" },
  { what: "Four wine glasses", state: "A day late", tone: "warning" },
  { what: "Winter boots", state: "Sent back", tone: "danger" },
] as const;

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <ul className="grid w-full max-w-sm gap-3 text-left">
      {parcels.map(({ what, state, tone }) => (
        <li key={what} className="flex items-center justify-between gap-4">
          <span className="min-w-0">{what}</span>
          <Badge {...props} tone={tone} className="shrink-0">
            {state}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
