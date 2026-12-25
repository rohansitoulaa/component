"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/* --choice-chips-spread runs from 0 to 1 and is the only part of the circle
   that moves. Its centre and its reach change at once, with each press. */
const styles = `
@property --choice-chips-spread {
  syntax: "<number>";
  inherits: false;
  initial-value: 0;
}
.choice-chips-fill {
  clip-path: circle(
    calc(var(--choice-chips-spread, 0) * var(--reach, 71%)) at
    var(--press-x, 50%) var(--press-y, 50%)
  );
}`;

/** Both copies of the label move over together to make room for the tick. */
const words =
  "inline-flex min-w-0 items-center gap-2 text-center text-balance wrap-anywhere transition-[translate] duration-200 ease-(--ease) group-data-chosen:translate-x-2.5 motion-reduce:transition-none [&_svg]:size-4 [&_svg]:shrink-0";

export interface ChoiceChip {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface ChoiceChipsProps extends Omit<
  ComponentProps<"fieldset">,
  "onChange" | "defaultValue" | "children"
> {
  /** The question being answered. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** The answers, in order. */
  options: readonly ChoiceChip[];
  /** Corner radius of the chips in pixels. */
  radius?: number;
  /** Lets people choose several answers instead of one. */
  multiple?: boolean;
  /** The most answers people can choose. Only used with `multiple`, and only counts chips on show. */
  max?: number;
  /** The chosen values, when the parent keeps them. A list in both modes. */
  value?: readonly string[];
  /** The starting values, when the chips keep their own. */
  defaultValue?: readonly string[];
  /** Called with every chosen value, in the order of the options. Those without a chip come last. */
  onValueChange?: (value: string[]) => void;
  /** Help shown under the chips. An error takes its place. */
  hint?: ReactNode;
  /** What's wrong. */
  error?: string;
  /** Shows a star after the label when `required` is set. Turn it off where `required` comes and goes. */
  requiredMark?: boolean;
  /** Asks for an answer before the form can be sent. */
  required?: boolean;
  /** What the browser says when an answer is required and none can be sent. */
  requiredText?: string;
  /** What screen readers hear once `max` is reached, with # for the number. */
  maxText?: string;
}

export function ChoiceChips({
  label,
  options,
  radius = 22,
  multiple = false,
  max = Infinity,
  value,
  defaultValue = [],
  onValueChange,
  hint,
  error,
  required = false,
  requiredText = "Choose at least one.",
  maxText = "You can choose up to #. Remove one to choose another.",
  name,
  form,
  className,
  ref,
  "aria-describedby": describedBy,
  requiredMark = true,
  ...props
}: ChoiceChipsProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const maxId = `${id}-max`;
  const [ownValue, setOwnValue] = useState(defaultValue);
  const chosen = value ?? ownValue;
  const [initial] = useState(chosen);
  const group = useRef<HTMLFieldSetElement>(null);
  // A choice whose chip is gone or disabled is kept, but it can't be sent. So it
  // counts toward neither the maximum nor an answer that is required.
  const sent = options.filter(
    (option) => !option.disabled && chosen.includes(option.value),
  );
  const full = multiple && sent.length >= max;
  // Radios see to this themselves, unless the chosen one is disabled.
  const stuck = options.some(
    (option) => option.disabled && chosen.includes(option.value),
  );
  const missing = required && sent.length === 0 && (multiple || stuck);

  useImperativeHandle(ref, () => group.current as HTMLFieldSetElement, []);

  function change(next: readonly string[]) {
    setOwnValue(next);
    onValueChange?.([...next]);
  }

  function choose(option: string) {
    if (!multiple) return change([option]);
    const adding = !chosen.includes(option);
    if (adding && full) return;
    const values = options.map((each) => each.value);
    change([
      ...values.filter((each) =>
        each === option ? adding : chosen.includes(each),
      ),
      ...chosen.filter((each) => !values.includes(each)),
    ]);
  }

  // A checkbox can only be required by itself, so the group's rule is set here.
  useEffect(() => {
    for (const input of group.current?.querySelectorAll("input") ?? []) {
      input.setCustomValidity(missing ? requiredText : "");
    }
  }, [missing, requiredText, options]);

  const reset = useEffectEvent(() => {
    if (chosen.join("\n") !== initial.join("\n")) change(initial);
  });
  // The browser resets the inputs by itself. A parent may keep its value.
  const match = useEffectEvent(() => {
    for (const input of group.current?.querySelectorAll("input") ?? []) {
      input.checked = chosen.includes(input.value);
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
      {...props}
      ref={group}
      form={form}
      role={multiple ? "group" : "radiogroup"}
      aria-required={(!multiple && required) || undefined}
      aria-invalid={(!multiple && !!error) || undefined}
      aria-describedby={joinIds(describedBy, (error || hint) && messageId)}
      className={cn("min-w-0 text-left", className)}
    >
      <style href="choice-chips" precedence="component">
        {styles}
      </style>
      {label && (
        <legend className="mb-3 text-base font-semibold text-pretty">
          {label}
          {required && requiredMark && <span aria-hidden> *</span>}
          {/* Checkboxes have no other way to say the group needs an answer. */}
          {required && multiple && <span className="sr-only">, required</span>}
        </legend>
      )}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const on = chosen.includes(option.value);
          const blocked = full && !on;
          return (
            <label
              key={option.value}
              data-chosen={on || undefined}
              style={{ borderRadius: radius }}
              className="group relative inline-flex min-h-11 max-w-full cursor-pointer items-center justify-center border border-input bg-card px-6 py-2 text-sm font-semibold text-card-foreground transition-colors duration-(--duration) ease-(--ease) select-none hover:bg-accent hover:text-accent-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-disabled:cursor-not-allowed has-disabled:opacity-50 has-aria-disabled:cursor-not-allowed has-aria-disabled:opacity-50 motion-reduce:duration-150"
            >
              <input
                type={multiple ? "checkbox" : "radio"}
                name={name ?? (multiple ? undefined : id)}
                form={form}
                value={option.value}
                checked={on}
                disabled={option.disabled}
                required={!multiple && required}
                aria-disabled={blocked || undefined}
                aria-invalid={(multiple && !!error) || undefined}
                aria-describedby={blocked ? maxId : undefined}
                onClick={markPress}
                onChange={() => choose(option.value)}
                className="absolute inset-0 z-10 m-0 size-full cursor-[inherit] appearance-none opacity-0"
              />
              <span className={words}>{option.label}</span>
              {/* The chosen chip lies on top and is uncovered from the press
                  point, so the label changes colour exactly at the edge. */}
              <span
                aria-hidden
                className="choice-chips-fill pointer-events-none absolute -inset-px flex items-center justify-center rounded-[inherit] bg-primary px-[calc(1.5rem+1px)] py-[calc(0.5rem+1px)] text-primary-foreground transition-[--choice-chips-spread] duration-200 ease-(--ease) group-data-chosen:[--choice-chips-spread:1] motion-reduce:opacity-0 motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:[--choice-chips-spread:1] motion-reduce:group-data-chosen:opacity-100 forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]"
              >
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="absolute left-3 size-4"
                >
                  <path
                    d="m3 8.5 3.5 3.5L13 5"
                    pathLength={1}
                    strokeDasharray={1}
                    className="transition-[stroke-dashoffset] duration-200 ease-(--ease) [stroke-dashoffset:1] group-data-chosen:delay-75 group-data-chosen:[stroke-dashoffset:0] motion-reduce:transition-none"
                  />
                </svg>
                <span className={words}>{option.label}</span>
              </span>
            </label>
          );
        })}
      </div>
      <div id={messageId} aria-live="polite" className="text-sm text-pretty">
        {error ? (
          <p className="mt-3 text-destructive">{error}</p>
        ) : (
          hint && <p className="mt-3 text-muted-foreground">{hint}</p>
        )}
      </div>
      <span id={maxId} role="status" className="sr-only">
        {full && maxText.replace("#", String(max))}
      </span>
    </fieldset>
  );
}

/** Keeps where the chip was pressed, in shares of its size so it still fits
    when the chip changes shape. A key press has no place and gets the centre. */
function markPress(event: MouseEvent<HTMLInputElement>) {
  const chip = event.currentTarget.parentElement;
  const fill = chip?.querySelector(".choice-chips-fill");
  // Pressed while the colour still moves: it turns around where it is.
  if (!chip || !fill || fill.getAnimations().length > 0) return;

  const box = fill.getBoundingClientRect();
  const byKey = event.detail === 0;
  const x = byKey ? 0.5 : (event.clientX - box.left) / box.width;
  const y = byKey ? 0.5 : (event.clientY - box.top) / box.height;
  chip.style.setProperty("--press-x", `${x * 100}%`);
  chip.style.setProperty("--press-y", `${y * 100}%`);
  // Far enough for the corner that is furthest away, whatever the shape.
  const furthest = Math.max(x, 1 - x, y, 1 - y);
  chip.style.setProperty("--reach", `${furthest * 142}%`);
}

/** Plain, because cn drops an id that looks like a class it knows. */
function joinIds(...ids: unknown[]) {
  return ids.filter(Boolean).join(" ") || undefined;
}
