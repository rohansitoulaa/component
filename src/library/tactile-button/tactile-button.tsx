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
}

export function TactileButton({
  tone = "primary",
  depth = 6,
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
        { "--depth": `${depth}px`, marginTop: depth, ...style } as CSSProperties
      }
      className={cn(
        "group inline-flex h-12 cursor-pointer rounded-lg bg-[color-mix(in_oklab,var(--cap)_60%,black)] text-base font-semibold whitespace-nowrap select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
        tones[tone],
        className,
      )}
    >
      <span className="inline-flex h-full w-full -translate-y-(--depth) items-center justify-center gap-2 rounded-[inherit] bg-(--cap) px-6 text-(--on-cap) transition-[translate,background-color] duration-300 ease-[cubic-bezier(0.3,2.2,0.5,1)] group-enabled:group-hover:bg-[color-mix(in_oklab,var(--cap)_88%,var(--on-cap))] group-enabled:group-active:translate-y-0 group-enabled:group-active:duration-75 group-enabled:group-active:ease-out motion-reduce:transition-none">
        {children}
      </span>
    </button>
  );
}
