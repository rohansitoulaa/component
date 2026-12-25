"use client";

import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

export interface SwitchProps extends Omit<
  ComponentProps<"button">,
  "value" | "onClick"
> {
  /** On or off, when the parent keeps the state. */
  checked?: boolean;
  /** The starting state, when the switch keeps its own. */
  defaultChecked?: boolean;
  /** Called with the new state. */
  onCheckedChange?: (checked: boolean) => void;
}

export function Switch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  name,
  disabled,
  className,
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
        onClick={() => change(!on)}
        className={cn(
          "inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-[3px] transition-colors duration-(--duration) ease-(--ease) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
          on
            ? "border-primary bg-primary forced-colors:bg-[Highlight]"
            : "border-muted-foreground bg-muted",
          className,
        )}
      >
        <span
          className={cn(
            "size-5 rounded-full transition-[translate,background-color] duration-(--duration) ease-(--ease) motion-reduce:transition-none",
            on
              ? "translate-x-5 bg-primary-foreground forced-colors:bg-[HighlightText]"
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
