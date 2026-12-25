import type { ComponentProps, CSSProperties } from "react";
import { cn } from "@/lib/utils";

const tones = {
  primary: "[--cap:var(--primary)] [--on-cap:var(--primary-foreground)]",
  secondary: "[--cap:var(--secondary)] [--on-cap:var(--secondary-foreground)]",
  destructive:
    "[--cap:var(--destructive)] [--on-cap:var(--destructive-foreground)]",
};

export interface TactileButtonProps extends ComponentProps<"button"> {
  /** The colour of the cap. The base is a darker shade of it. */
  tone?: "primary" | "secondary" | "destructive";
  /** How far the cap stands above its base, in pixels. */
  depth?: number;
  /** How far the cap overshoots when it comes back up. 0 is not at all, and 0.3 is the most. */
  bounce?: number;
}

export function TactileButton({
  tone = "primary",
  depth = 6,
  bounce = 0.3,
  type = "button",
  className,
  style,
  children,
  ...props
}: TactileButtonProps) {
  return (
    <button
      {...props}
      type={type}
      style={
        {
          "--depth": `${depth}px`,
          "--spring": `cubic-bezier(0.3, ${1 + Math.min(0.3, Math.max(0, bounce)) * 1.2}, 0.5, 1)`,
          marginTop: depth,
          ...style,
        } as CSSProperties
      }
      className={cn(
        "group relative inline-flex h-12 cursor-pointer rounded-lg bg-[color-mix(in_oklab,var(--cap)_60%,black)] text-base font-semibold whitespace-nowrap select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
        tones[tone],
        className,
      )}
    >
      {/* The cap sinks away from under a pointer on its top edge. This part stays
          and keeps the click. */}
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-full h-(--depth)"
      />
      <span className="inline-flex h-full w-full -translate-y-(--depth) items-center justify-center gap-2 rounded-[inherit] bg-(--cap) px-6 text-(--on-cap) transition-[translate,background-color] duration-300 ease-(--spring) group-enabled:group-hover:bg-[color-mix(in_oklab,var(--cap)_88%,var(--on-cap))] group-enabled:group-active:translate-y-0 group-enabled:group-active:duration-75 group-enabled:group-active:ease-out motion-reduce:transition-[background-color] motion-reduce:duration-150">
        {children}
      </span>
    </button>
  );
}
