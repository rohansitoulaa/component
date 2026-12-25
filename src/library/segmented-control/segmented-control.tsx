"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "min-h-7 px-3 text-sm",
  md: "min-h-9 px-4 text-sm",
};

export interface Segment {
  value: string;
  /** Put text beside an icon in a span, so it can shorten. */
  label: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps extends Omit<
  ComponentProps<"fieldset">,
  "onChange" | "defaultValue" | "children"
> {
  /** Names the choice for screen readers. It isn't shown. */
  label: string;
  /** The segments, in order. */
  options: readonly Segment[];
  /** The chosen value, when the parent keeps it. Null means none. */
  value?: string | null;
  /** The starting value, when the control keeps its own. */
  defaultValue?: string | null;
  /** Called with the new value. Null after a form reset to nothing. */
  onValueChange?: (value: string | null) => void;
  /** Asks for a choice before the form can be sent. */
  required?: boolean;
  /** What the browser says when an answer is required, but the chosen one is disabled. */
  requiredText?: string;
  /** Height and padding. */
  size?: "sm" | "md";
  /** How far the marker swings past its place. 0 glides, 1 is very springy. */
  bounce?: number;
}

export function SegmentedControl({
  label,
  options,
  value,
  defaultValue = null,
  onValueChange,
  required,
  requiredText = "Choose another one.",
  size = "md",
  bounce = 0.2,
  name,
  form,
  className,
  ref,
  ...props
}: SegmentedControlProps) {
  const id = useId();
  const [ownValue, setOwnValue] = useState(defaultValue);
  const chosen = value === undefined ? ownValue : value;
  const [initial] = useState(chosen);
  const group = useRef<HTMLFieldSetElement>(null);
  const reducedMotion = useReducedMotion();

  useImperativeHandle(ref, () => group.current as HTMLFieldSetElement, []);

  function change(next: string | null) {
    setOwnValue(next);
    onValueChange?.(next);
  }

  // Radios see to a required answer themselves, unless the chosen one is
  // disabled: then nothing would be sent.
  const missing =
    !!required &&
    options.some((option) => option.disabled && option.value === chosen);
  useEffect(() => {
    for (const input of group.current?.querySelectorAll("input") ?? []) {
      input.setCustomValidity(missing ? requiredText : "");
    }
  }, [missing, requiredText, options]);

  const reset = useEffectEvent(() => {
    if (chosen !== initial) change(initial);
  });
  // The browser resets the radios by itself. A parent may keep its value.
  const match = useEffectEvent(() => {
    for (const input of group.current?.querySelectorAll("input") ?? []) {
      input.checked = input.value === chosen;
    }
  });
  const leaveOut = useEffectEvent((data: FormData) => {
    if (!name) data.delete(id);
  });

  useEffect(() => {
    const owner = group.current?.form;
    if (!owner) return;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const controller = new AbortController();
    const { signal } = controller;
    owner.addEventListener(
      "reset",
      (event) => {
        // Later, once every listener has had the chance to cancel the reset.
        const timer = setTimeout(() => {
          timers.delete(timer);
          if (event.defaultPrevented) return;
          reset();
          timers.add(setTimeout(match));
        });
        timers.add(timer);
      },
      { signal },
    );
    // Radios need a shared name to work as a group. One made up here has no
    // place in what the form sends.
    owner.addEventListener("formdata", (event) => leaveOut(event.formData), {
      signal,
    });
    return () => {
      controller.abort();
      timers.forEach(clearTimeout);
    };
  }, [form]);

  return (
    <fieldset
      aria-label={label}
      {...props}
      ref={group}
      form={form}
      role="radiogroup"
      aria-required={required}
      className={cn(
        "isolate inline-grid auto-cols-[minmax(max-content,1fr)] grid-flow-col rounded-xl bg-muted p-1 disabled:opacity-50",
        className,
      )}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            "relative inline-flex cursor-pointer items-center justify-center rounded-lg font-semibold whitespace-nowrap text-muted-foreground transition-colors duration-(--duration) ease-(--ease) select-none hover:text-foreground has-checked:text-card-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-ring has-disabled:cursor-not-allowed has-disabled:hover:text-muted-foreground has-checked:has-disabled:text-card-foreground motion-reduce:duration-150 pointer-coarse:min-h-11",
            option.disabled && "opacity-50",
            sizes[size],
          )}
        >
          {chosen === option.value && (
            // One marker, shared by the group. A spring lets a second choice
            // turn it around halfway without a jump. With reduced motion each
            // choice has its own, which fades in.
            <motion.span
              aria-hidden
              layoutId={reducedMotion ? undefined : `${id}-marker`}
              layoutDependency={chosen}
              transition={{
                type: "spring",
                visualDuration: 0.25,
                bounce: Math.min(0.3, Math.max(0, bounce)),
              }}
              style={{ borderRadius: "var(--radius)" }}
              className="absolute inset-0 -z-10 border border-input bg-card shadow-base motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:starting:opacity-0 forced-colors:border-[Highlight]"
            />
          )}
          <input
            type="radio"
            name={name ?? id}
            form={form}
            value={option.value}
            checked={chosen === option.value}
            disabled={option.disabled}
            required={required}
            onChange={() => change(option.value)}
            className="absolute inset-0 m-0 size-full cursor-[inherit] appearance-none opacity-0"
          />
          <span className="pointer-events-none inline-flex items-center gap-2 [&_svg]:size-4">
            {typeof option.label === "string" ? (
              <span>{option.label}</span>
            ) : (
              option.label
            )}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
