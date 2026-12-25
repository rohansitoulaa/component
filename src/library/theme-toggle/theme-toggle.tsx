"use client";

import { useId, useImperativeHandle, useRef, type ComponentProps } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

/* Only while this button is changing the theme, so other view transitions on
   the page keep their own animation. */
const styles = `
html[data-theme-wipe]::view-transition-old(root),
html[data-theme-wipe]::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}`;

/** Counts wipes across every toggle on the page. */
let wipes = 0;

export interface ThemeToggleProps extends Omit<
  ComponentProps<"button">,
  "onClick"
> {
  /** Whether the dark theme is on. */
  dark: boolean;
  /** Called with the new value. Apply it to the page straight away. */
  onDarkChange: (dark: boolean) => void;
  /** The name screen readers hear. */
  label?: string;
  /** How long the new theme takes to cover the page, in milliseconds. */
  duration?: number;
}

export function ThemeToggle({
  dark,
  onDarkChange,
  label = "Dark mode",
  duration = 500,
  className,
  ref,
  ...props
}: ThemeToggleProps) {
  const button = useRef<HTMLButtonElement>(null);
  const maskId = useId();

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  function toggle() {
    const root = document.documentElement;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (still || !button.current || !document.startViewTransition) {
      onDarkChange(!dark);
      return;
    }

    const box = button.current.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const wipe = ++wipes;
    root.dataset.themeWipe = "";
    const transition = document.startViewTransition(() =>
      flushSync(() => onDarkChange(!dark)),
    );
    transition.ready
      .then(() =>
        root.animate(
          {
            clipPath: [
              `circle(0 at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        ),
      )
      // A second press skips the first wipe. The theme still changes.
      .catch(() => {});
    transition.finished.finally(() => {
      // A newer wipe still needs the attribute.
      if (wipe === wipes) delete root.dataset.themeWipe;
    });
  }

  return (
    <>
      <style href="theme-toggle" precedence="component">
        {styles}
      </style>
      <button
        {...props}
        ref={button}
        type="button"
        role="switch"
        aria-checked={dark}
        aria-label={label}
        onClick={toggle}
        className={cn(
          "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-foreground transition-colors duration-(--duration) ease-(--ease) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring enabled:hover:bg-accent enabled:hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
          className,
        )}
      >
        <svg aria-hidden viewBox="0 0 24 24" className="size-5">
          <mask id={maskId}>
            <rect width="24" height="24" fill="white" />
            <circle
              cx="17"
              cy="7"
              r="7"
              fill="black"
              className={cn(
                "transition-[translate] duration-500 ease-(--ease) motion-reduce:transition-none",
                !dark && "translate-x-3 -translate-y-3",
              )}
            />
          </mask>
          <circle
            cx="12"
            cy="12"
            r="9"
            fill="currentColor"
            mask={`url(#${maskId})`}
            className={cn(
              "origin-center transition-[scale] duration-500 ease-(--ease) motion-reduce:transition-none",
              !dark && "scale-[0.55]",
            )}
          />
          <path
            d="M12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2M4.6 4.6 6 6M18 18l1.4 1.4M4.6 19.4 6 18M18 6l1.4-1.4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className={cn(
              "origin-center transition-[opacity,scale,rotate] duration-500 ease-(--ease) motion-reduce:transition-none",
              dark && "scale-50 rotate-45 opacity-0",
            )}
          />
        </svg>
      </button>
    </>
  );
}
