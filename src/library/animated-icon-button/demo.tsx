import type { DemoProps } from "@/registry/define";
import { AnimatedIconButton } from "./animated-icon-button";
import type meta from "./meta";

const icons = [
  ["Delete", "trash"],
  ["Open the letter", "mail"],
  ["Inbox", "inbox"],
  ["Send", "send"],
  ["Chat", "chat"],
  ["Mark all as read", "checks"],
  ["Activity", "pulse"],
  ["Add", "plus"],
  ["Search", "search"],
  ["Settings", "settings"],
] as const;

export default function Demo({
  motion,
  variant,
  size,
}: DemoProps<typeof meta>) {
  return (
    <div className="flex max-w-72 flex-wrap items-center justify-center gap-1">
      {icons.map(([label, icon]) => (
        <AnimatedIconButton
          key={icon}
          label={label}
          icon={icon}
          variant={variant}
          size={size}
        />
      ))}
      <AnimatedIconButton
        label="Pin, your own icon"
        motion={motion}
        variant={variant}
        size={size}
      >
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
      </AnimatedIconButton>
    </div>
  );
}
