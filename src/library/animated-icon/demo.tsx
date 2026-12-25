import type { DemoProps } from "@/registry/define";
import { AnimatedIcon } from "./animated-icon";
import type meta from "./meta";

const icons = [
  ["Bin", "trash"],
  ["Letter", "mail"],
  ["Inbox", "inbox"],
  ["Paper plane", "send"],
  ["Speech bubble", "chat"],
  ["Two ticks", "checks"],
  ["Heartbeat", "pulse"],
  ["Plus", "plus"],
  ["Magnifier", "search"],
  ["Gear", "settings"],
] as const;

export default function Demo({ motion, ...props }: DemoProps<typeof meta>) {
  return (
    <div className="flex max-w-96 flex-wrap items-center justify-center gap-8">
      {icons.map(([label, name]) => (
        <AnimatedIcon key={name} {...props} label={label} name={name} />
      ))}
      <AnimatedIcon {...props} label="Pin, your own icon" motion={motion}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 15.5V21M8.5 3.5h7l-1 6 3 3.5v2.5h-11V13l3-3.5-1-6Z" />
        </svg>
      </AnimatedIcon>
    </div>
  );
}
