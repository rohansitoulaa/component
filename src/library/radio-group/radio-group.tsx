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

export interface RadioOption {
  value: string;
  label: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps extends Omit<
  ComponentProps<"fieldset">,
  "onChange" | "defaultValue" | "children"
> {
  /** The question being answered. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** The choices, in order. */
  options: readonly RadioOption[];
  /** The chosen value, when the parent keeps the state. Null means none. */
  value?: string | null;
  /** The starting value, when the group keeps its own. */
  defaultValue?: string | null;
  /** Called with the new value. Null after a form reset to nothing. */
  onValueChange?: (value: string | null) => void;
  /** Help shown under the group. An error takes its place. */
  hint?: ReactNode;
  /** What's wrong. */
  error?: string;
  /** Shows a star after the label when `required` is set. Turn it off where `required` comes and goes. */
  requiredMark?: boolean;
  /** Asks for a choice before the form can be sent. */
  required?: boolean;
  /** What the browser says when an answer is required, but the chosen one is disabled. */
  requiredText?: string;
  /** Which way the options run. A row wraps when it's out of room. */
  orientation?: "vertical" | "horizontal";
}

export function RadioGroup({
  label,
  options,
  value,
  defaultValue = null,
  onValueChange,
  hint,
  error,
  required,
  requiredText = "Choose another one.",
  orientation = "vertical",
  name,
  form,
  className,
  ref,
  "aria-describedby": describedBy,
  requiredMark = true,
  ...props
}: RadioGroupProps) {
  const id = useId();
  const messageId = `${id}-message`;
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

  // Resetting the form puts the first choice back.
  const reset = useEffectEvent(() => {
    if (chosen !== initial) change(initial);
  });
  const leaveOut = useEffectEvent((data: FormData) => {
    if (!name) data.delete(id);
  });
  useEffect(() => {
    const owner = group.current?.form;
    let timer: ReturnType<typeof setTimeout>;
    // Later, because the page may still call the reset off.
    function onReset(event: Event) {
      timer = setTimeout(() => {
        if (!event.defaultPrevented) reset();
      });
    }
    // Radios need a shared name to work as a group. One made up here has no
    // place in what the form sends.
    const onFormData = (event: FormDataEvent) => leaveOut(event.formData);
    owner?.addEventListener("reset", onReset);
    owner?.addEventListener("formdata", onFormData);
    return () => {
      clearTimeout(timer);
      owner?.removeEventListener("formdata", onFormData);
      owner?.removeEventListener("reset", onReset);
    };
  }, [form]);

  return (
    <fieldset
      {...props}
      ref={group}
      form={form}
      role="radiogroup"
      aria-required={required}
      aria-invalid={error ? true : props["aria-invalid"]}
      aria-describedby={joinIds(describedBy, (error || hint) && messageId)}
      className={cn("min-w-0 text-left disabled:opacity-50", className)}
    >
      {label && (
        <legend className="mb-2 text-sm font-medium">
          {label}
          {required && requiredMark && <span aria-hidden> *</span>}
        </legend>
      )}
      <div
        className={cn(
          "flex gap-3 pointer-coarse:gap-y-0",
          orientation === "vertical" ? "flex-col" : "flex-wrap gap-x-6",
        )}
      >
        {options.map((option, index) => {
          const optionId = `${id}-${index}`;
          return (
            // All of it can be pressed. The ids keep the hint out of the name.
            <label
              key={option.value}
              className={cn(
                "flex min-h-6 w-fit max-w-full cursor-pointer items-start gap-3 has-disabled:cursor-not-allowed pointer-coarse:min-h-11 pointer-coarse:py-2.5",
                option.disabled && "opacity-50",
              )}
            >
              <span className="relative my-0.5 grid size-5 shrink-0 place-items-center">
                <input
                  type="radio"
                  // Without a name, the browser wouldn't treat them as a group.
                  name={name ?? id}
                  form={form}
                  value={option.value}
                  checked={chosen === option.value}
                  disabled={option.disabled}
                  required={required}
                  onChange={() => change(option.value)}
                  aria-labelledby={`${optionId}-label`}
                  aria-describedby={
                    option.hint ? `${optionId}-hint` : undefined
                  }
                  className={cn(
                    "peer absolute inset-0 cursor-pointer appearance-none rounded-full border border-muted-foreground bg-card transition-colors duration-(--duration) ease-(--ease) after:absolute after:-inset-2 checked:border-primary hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-foreground disabled:cursor-not-allowed motion-reduce:duration-150",
                    error && "border-destructive",
                  )}
                />
                {chosen === option.value && (
                  // One dot, shared by the group, so it travels between options.
                  // With reduced motion each option has its own, which fades in.
                  <motion.span
                    aria-hidden
                    layoutId={reducedMotion ? undefined : `${id}-dot`}
                    layoutDependency={chosen}
                    transition={{
                      type: "spring",
                      visualDuration: 0.18,
                      bounce: 0.3,
                    }}
                    className="pointer-events-none relative size-2.5 rounded-full bg-primary motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:starting:opacity-0 forced-colors:bg-[Highlight]"
                  />
                )}
              </span>
              <span className="min-w-0 text-pretty wrap-anywhere">
                <span id={`${optionId}-label`} className="text-base">
                  {option.label}
                </span>
                {option.hint && (
                  <span
                    id={`${optionId}-hint`}
                    className="block text-sm text-muted-foreground"
                  >
                    {option.hint}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
      <div
        id={messageId}
        aria-live="polite"
        className="text-sm text-pretty wrap-anywhere"
      >
        {error ? (
          <p className="mt-2 text-destructive transition-[opacity,translate] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:-translate-y-1 starting:opacity-0">
            {error}
          </p>
        ) : (
          hint && <p className="mt-2 text-muted-foreground">{hint}</p>
        )}
      </div>
    </fieldset>
  );
}

/** Plain, because cn drops an id that looks like a class it knows. */
function joinIds(...ids: unknown[]) {
  return ids.filter(Boolean).join(" ") || undefined;
}
