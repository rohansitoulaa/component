"use client";

import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";

const sizes = {
  sm: { track: "h-6 w-10", thumb: "size-4", on: "translate-x-4" },
  md: { track: "h-7 w-12", thumb: "size-5", on: "translate-x-5" },
  lg: { track: "h-8 w-14", thumb: "size-6", on: "translate-x-6" },
};

export interface SwitchProps extends Omit<
  ComponentProps<"button">,
  "value" | "onClick"
> {
  /** Height of the track, and the thumb with it. */
  size?: "sm" | "md" | "lg";
  /** How long the thumb travels, in milliseconds. */
  duration?: number;
  /** On or off, when the parent keeps the state. */
  checked?: boolean;
  /** The starting state, when the switch keeps its own. */
  defaultChecked?: boolean;
  /** Called with the new state. */
  onCheckedChange?: (checked: boolean) => void;
}

export function Switch({
  size = "md",
  duration,
  checked,
  defaultChecked = false,
  onCheckedChange,
  name,
  disabled,
  className,
  style,
  form,
  ref,
  ...props
}: SwitchProps) {
  const [ownChecked, setOwnChecked] = useState(defaultChecked);
  const on = checked ?? ownChecked;
  const [initial] = useState(on);
  const button = useRef<HTMLButtonElement>(null);

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  function change(next: boolean) {
    setOwnChecked(next);
    onCheckedChange?.(next);
  }

  // Resetting the form puts the switch back, as it does a checkbox.
  const reset = useEffectEvent(() => {
    if (on !== initial) change(initial);
  });
  useEffect(() => {
    const owner = button.current?.form;
    let timer: ReturnType<typeof setTimeout>;
    // Later, because the page may still call the reset off.
    function onReset(event: Event) {
      timer = setTimeout(() => {
        if (!event.defaultPrevented) reset();
      });
    }
    owner?.addEventListener("reset", onReset);
    return () => {
      clearTimeout(timer);
      owner?.removeEventListener("reset", onReset);
    };
  }, [form]);

  return (
    <>
      <button
        {...props}
        ref={button}
        form={form}
        type="button"
        role="switch"
        aria-checked={on}
        disabled={disabled}
        style={
          {
            "--travel-time":
              duration === undefined ? undefined : `${duration}ms`,
            ...style,
          } as CSSProperties
        }
        onClick={() => change(!on)}
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer items-center rounded-full border p-[3px] transition-colors duration-(--duration) ease-(--ease) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:duration-150",
          // A finger gets a taller area to hit.
          "pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:top-1/2 pointer-coarse:after:h-11 pointer-coarse:after:-translate-y-1/2",
          sizes[size].track,
          on
            ? "border-primary bg-primary forced-colors:bg-[Highlight]"
            : "border-muted-foreground bg-muted",
          className,
        )}
      >
        <span
          className={cn(
            "rounded-full transition-[translate,background-color] duration-[var(--travel-time,var(--duration))] ease-(--ease) motion-reduce:transition-[background-color] motion-reduce:duration-150",
            sizes[size].thumb,
            on && sizes[size].on,
            on
              ? "bg-primary-foreground forced-colors:bg-[HighlightText]"
              : "bg-muted-foreground forced-colors:bg-[ButtonText]",
          )}
        />
      </button>
      {name && on && (
        <input
          type="hidden"
          name={name}
          value="on"
          form={form}
          disabled={disabled}
        />
      )}
    </>
  );
}
