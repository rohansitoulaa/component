"use client";

import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends Omit<ComponentProps<"input">, "type"> {
  /** The text beside the box. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** Help shown under the label. An error takes its place. */
  hint?: ReactNode;
  /** What's wrong, such as terms that still need accepting. */
  error?: string;
  /** Shows a star after the label when `required` is set. Turn it off where `required` comes and goes. */
  requiredMark?: boolean;
  /** Neither on nor off, for a box that stands for a partly ticked list. */
  indeterminate?: boolean;
  /** Draws a line through the label when ticked, as on a to-do list. */
  strikeThrough?: boolean;
  /** Styles the outer element. The rest of the props go to the input. */
  className?: string;
}

export function Checkbox({
  label,
  hint,
  error,
  indeterminate = false,
  strikeThrough = false,
  className,
  id,
  ref,
  checked,
  "aria-describedby": describedBy,
  requiredMark = true,
  ...props
}: CheckboxProps) {
  const ownId = useId();
  const inputId = id ?? ownId;
  const labelId = `${ownId}-label`;
  const messageId = `${ownId}-message`;
  const input = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => input.current as HTMLInputElement, []);

  // The browser clears the mixed state on every click, so set it again
  // whenever the ticked state may have changed too.
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  }, [indeterminate, checked]);

  return (
    <div className={cn("group text-left", className)}>
      <div className="flex min-h-6 items-start gap-3 has-disabled:opacity-50 pointer-coarse:min-h-11 pointer-coarse:py-2.5">
        <span className="relative my-0.5 grid size-5 shrink-0 place-items-center">
          <input
            {...props}
            ref={input}
            id={inputId}
            type="checkbox"
            checked={checked}
            // The hint is a label too, so this keeps it out of the name.
            aria-labelledby={
              props["aria-labelledby"] ?? (label ? labelId : undefined)
            }
            aria-invalid={error ? true : props["aria-invalid"]}
            aria-describedby={joinIds(
              describedBy,
              (error || hint) && messageId,
            )}
            // At most 30%, because a round box looks like a radio button.
            className="peer absolute inset-0 cursor-pointer appearance-none rounded-[min(calc(var(--radius)*0.6),30%)] border border-muted-foreground bg-card transition-colors duration-(--duration) ease-(--ease) after:absolute after:-inset-3 checked:border-primary indeterminate:border-primary hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-foreground disabled:cursor-not-allowed aria-invalid:border-destructive motion-reduce:duration-150"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 scale-50 rounded-[min(calc(var(--radius)*0.6),30%)] bg-primary opacity-0 transition-[scale,opacity] duration-150 ease-(--ease) peer-checked:scale-100 peer-checked:opacity-100 peer-indeterminate:scale-100 peer-indeterminate:opacity-100 motion-reduce:transition-opacity motion-reduce:duration-150 forced-colors:bg-[Highlight]"
          />
          <Mark
            d="m4.5 10.5 3.5 3.5 7.5-8"
            className="peer-[:checked:not(:indeterminate)]:opacity-100 peer-[:checked:not(:indeterminate)]:[stroke-dashoffset:0]"
          />
          <Mark
            d="M5.5 10h9"
            className="peer-indeterminate:opacity-100 peer-indeterminate:[stroke-dashoffset:0]"
          />
        </span>
        {label && (
          <label
            id={labelId}
            htmlFor={inputId}
            className="cursor-pointer text-base text-pretty group-has-disabled:cursor-not-allowed"
          >
            <span
              className={cn(
                strikeThrough &&
                  "bg-linear-to-r from-current to-current bg-[length:0%_1px] bg-position-[0_55%] bg-no-repeat transition-[background-size,color] duration-(--duration) ease-(--ease) group-has-checked:bg-[length:100%_1px] group-has-checked:text-muted-foreground motion-reduce:transition-[color] motion-reduce:duration-150 forced-colors:group-has-checked:line-through",
              )}
            >
              {label}
            </span>
            {props.required && requiredMark && <span aria-hidden> *</span>}
          </label>
        )}
      </div>
      <div
        id={messageId}
        aria-live="polite"
        className={cn("text-sm text-pretty", label && "pl-8")}
      >
        {error ? (
          <p className="text-destructive transition-[opacity,translate] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:-translate-y-1 starting:opacity-0">
            {error}
          </p>
        ) : (
          hint && (
            <p className="text-muted-foreground">
              {label ? (
                <label
                  htmlFor={inputId}
                  className="cursor-pointer group-has-disabled:cursor-not-allowed"
                >
                  {hint}
                </label>
              ) : (
                hint
              )}
            </p>
          )
        )}
      </div>
    </div>
  );
}

/** A line that draws itself. It starts after the box has begun to fill. */
function Mark({ d, className }: { d: string; className: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      className={cn(
        "pointer-events-none absolute inset-0 size-5 text-primary-foreground opacity-0 transition-[stroke-dashoffset,opacity] duration-(--duration) ease-(--ease) [stroke-dashoffset:1] motion-reduce:transition-opacity motion-reduce:duration-150 forced-colors:text-[HighlightText]",
        className,
      )}
    >
      <path
        d={d}
        pathLength={1}
        strokeDasharray={1}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Plain, because cn drops an id that looks like a class it knows. */
function joinIds(...ids: unknown[]) {
  return ids.filter(Boolean).join(" ") || undefined;
}
