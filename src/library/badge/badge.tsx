import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/* Amber isn't in the theme, so it is the theme's red, turned towards yellow at
   the same strength. Older browsers get the text colour. */
const tones = {
  neutral: "bg-secondary text-secondary-foreground",
  info: "bg-accent text-accent-foreground",
  success: "[--tone:var(--primary)]",
  warning:
    "[--tone:var(--foreground)] supports-[color:oklch(from_red_l_c_h)]:[--tone:oklch(from_var(--destructive)_l_c_calc(h+45))]",
  danger: "[--tone:var(--destructive)]",
};
/** The words are mostly the colour of text, so they stay easy to read. */
const mixed =
  "bg-[color-mix(in_oklab,var(--tone)_16%,var(--card))] text-[color-mix(in_oklab,var(--tone)_65%,var(--foreground))]";

const marks = {
  info: "M8 7.3v3.9M8 4.7v.1",
  success: "m3.8 8.4 2.8 2.8 5.6-6.2",
  warning: "M8 2.8 14 13.2H2L8 2.8ZM8 6.7v2.7M8 11.2v.1",
  danger: "m4.5 4.5 7 7m0-7-7 7",
};

const sizes = {
  sm: "min-h-5 px-1.5 text-xs",
  md: "min-h-6 px-2 text-sm",
};

export interface BadgeProps extends ComponentProps<"span"> {
  /** One to three words for the state. */
  children: ReactNode;
  /** What kind of news it is. Each has its own mark as well as its colour. */
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  /** Another small mark, or null for none. */
  icon?: ReactNode;
  /** Height and text size. */
  size?: "sm" | "md";
}

export function Badge({
  children,
  tone = "neutral",
  icon,
  size = "md",
  className,
  ...props
}: BadgeProps) {
  const mark =
    icon === undefined && tone !== "neutral" ? (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={marks[tone]} />
      </svg>
    ) : (
      icon
    );

  return (
    <span
      {...props}
      className={cn(
        "inline-flex w-fit max-w-full items-center gap-1 rounded-md align-middle font-medium forced-colors:border",
        sizes[size],
        tone !== "neutral" && tone !== "info" && mixed,
        tones[tone],
        className,
      )}
    >
      {mark && (
        <span
          aria-hidden
          className="grid size-3.5 shrink-0 place-items-center [&_svg]:size-3.5"
        >
          {mark}
        </span>
      )}
      <span className="min-w-0 truncate">{children}</span>
    </span>
  );
}
