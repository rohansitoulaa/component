"use client";

import {
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";

const styles = `
@keyframes ripple-button-spread {
  from { scale: 0; }
}
@keyframes ripple-button-fade {
  to { opacity: 0; }
}`;

/* The ripple moves the background away from the label's colour, so the label
   stays easy to read while it passes. Hovering shows a little of it. */
const variants = {
  primary:
    "bg-primary text-primary-foreground [--ripple:color-mix(in_oklab,var(--primary)_66%,var(--foreground))] enabled:hover:bg-[color-mix(in_oklab,var(--primary)_90%,var(--foreground))]",
  secondary:
    "bg-secondary text-secondary-foreground [--ripple:color-mix(in_oklab,var(--secondary)_68%,var(--primary))] enabled:hover:bg-[color-mix(in_oklab,var(--secondary)_92%,var(--primary))]",
  outline:
    "border border-input bg-card text-card-foreground [--ripple:color-mix(in_oklab,var(--card)_72%,var(--primary))] enabled:hover:bg-[color-mix(in_oklab,var(--card)_94%,var(--primary))]",
};

/** More than this at once can't be told apart. */
const most = 5;

type Ripple = { id: number; x: number; y: number; radius: number };

export interface RippleButtonProps extends ComponentProps<"button"> {
  /** Main action, second action, or quiet with a border. */
  variant?: "primary" | "secondary" | "outline";
  /** How long a ripple lasts, in milliseconds. */
  duration?: number;
}

export function RippleButton({
  variant = "primary",
  duration = 700,
  type = "button",
  className,
  children,
  onPointerDown,
  onClick,
  ...props
}: RippleButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const count = useRef(0);

  /** Starts at a point in the window, or in the middle without one. */
  function spread(
    button: HTMLButtonElement,
    from?: { clientX: number; clientY: number },
  ) {
    const box = button.getBoundingClientRect();
    const x = from ? from.clientX - box.left : box.width / 2;
    const y = from ? from.clientY - box.top : box.height / 2;
    // Just past the corner farthest away.
    const radius =
      4 + Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
    const id = count.current++;
    setRipples((current) => [...current.slice(1 - most), { id, x, y, radius }]);
  }

  return (
    <>
      <style href="ripple-button" precedence="component">
        {styles}
      </style>
      <button
        {...props}
        type={type}
        onPointerDown={(event) => {
          const off = event.currentTarget.matches(":disabled");
          if (event.button === 0 && !off) spread(event.currentTarget, event);
          onPointerDown?.(event);
        }}
        onClick={(event) => {
          // From the keyboard or assistive tech, so no press came before it.
          if (event.detail === 0) spread(event.currentTarget);
          onClick?.(event);
        }}
        className={cn(
          "relative isolate inline-flex h-12 cursor-pointer touch-manipulation items-center justify-center gap-2 overflow-hidden rounded-lg px-6 text-base font-semibold whitespace-nowrap transition-[scale,background-color] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-[background-color] motion-reduce:duration-150",
          variants[variant],
          className,
        )}
      >
        {ripples.map(({ id, x, y, radius }) => (
          <span
            key={id}
            aria-hidden
            onAnimationEnd={(event) => {
              if (event.animationName !== "ripple-button-fade") return;
              setRipples((current) =>
                current.filter((ripple) => ripple.id !== id),
              );
            }}
            style={
              {
                left: x - radius,
                top: y - radius,
                width: radius * 2,
                height: radius * 2,
                "--time": `${duration}ms`,
              } as CSSProperties
            }
            className="pointer-events-none absolute -z-10 animate-[ripple-button-spread_var(--time)_cubic-bezier(0.2,0.7,0.3,1),ripple-button-fade_calc(var(--time)*0.6)_ease-out_calc(var(--time)*0.4)_forwards] rounded-full bg-(--ripple) motion-reduce:animate-[ripple-button-fade_var(--time)_ease-out_forwards]"
          />
        ))}
        {children}
      </button>
    </>
  );
}
