"use client";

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

/** Screen readers hear the count from this many characters left. */
const nearlyFull = 20;

export interface TextAreaProps extends Omit<
  ComponentProps<"textarea">,
  "rows" | "cols"
> {
  /** What the field is for. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** Help shown under the field. An error takes its place. */
  hint?: ReactNode;
  /** What's wrong. A new one shakes the field once. */
  error?: string;
  /** How many lines tall it is when empty. */
  minRows?: number;
  /** How many lines tall it gets before it scrolls. */
  maxRows?: number;
  /** Shows how many characters are used, out of `maxLength` when that is set. */
  showCount?: boolean;
  /** Styles the outer element. The rest of the props go to the textarea. */
  className?: string;
}

export function TextArea({
  label,
  hint,
  error,
  minRows = 3,
  maxRows = 10,
  showCount = false,
  className,
  id,
  ref,
  value,
  defaultValue,
  maxLength,
  onChange,
  "aria-describedby": describedBy,
  ...props
}: TextAreaProps) {
  const ownId = useId();
  const inputId = id ?? ownId;
  const messageId = `${ownId}-message`;
  const input = useRef<HTMLTextAreaElement>(null);
  const [typed, setTyped] = useState(String(defaultValue ?? ""));
  const text = value === undefined ? typed : String(value);

  useImperativeHandle(ref, () => input.current as HTMLTextAreaElement);

  // An error that is there from the start doesn't shake.
  const lastError = useRef(error);
  useEffect(() => {
    if (error && error !== lastError.current) shake(input.current);
    lastError.current = error;
  }, [error]);

  // The browser empties the field just after the reset event.
  const read = useEffectEvent(() => setTyped(input.current?.value ?? ""));
  useEffect(() => {
    const form = input.current?.form;
    let timer: ReturnType<typeof setTimeout>;
    function onReset() {
      timer = setTimeout(() => read());
    }
    form?.addEventListener("reset", onReset);
    return () => {
      clearTimeout(timer);
      form?.removeEventListener("reset", onReset);
    };
  }, []);

  // Browsers without field-sizing are measured, again when the width changes.
  useEffect(() => {
    fit(input.current);
  }, [text]);
  useEffect(() => {
    if (!input.current || growsByItself()) return;
    let width = 0;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === width) return;
      width = entry.contentRect.width;
      fit(input.current);
    });
    observer.observe(input.current);
    return () => observer.disconnect();
  }, []);

  const left = maxLength === undefined ? Infinity : maxLength - text.length;

  return (
    <div className={cn("w-full text-left", className)}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium">
          {label}
          {props.required && <span aria-hidden> *</span>}
        </label>
      )}
      <textarea
        {...props}
        ref={input}
        id={inputId}
        value={value}
        defaultValue={defaultValue}
        maxLength={maxLength}
        onChange={(event) => {
          setTyped(event.target.value);
          onChange?.(event);
        }}
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={cn(describedBy, (error || hint) && messageId)}
        // One line is 1lh. The rest is the padding and the border.
        style={{
          minHeight: `calc(${minRows}lh + 1.25rem + 2px)`,
          maxHeight: `calc(${maxRows}lh + 1.25rem + 2px)`,
          ...props.style,
        }}
        className="block field-sizing-content w-full min-w-0 resize-none rounded-lg border border-input bg-card px-3 py-2.5 text-base text-card-foreground outline-none transition-colors duration-(--duration) ease-(--ease) placeholder:text-muted-foreground focus:border-foreground disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:not-focus:border-destructive motion-reduce:transition-none"
      />
      <div className="flex justify-between gap-4 text-sm">
        <div id={messageId} aria-live="polite" className="text-pretty">
          {error ? (
            <p className="mt-1.5 text-destructive transition-[opacity,translate] duration-(--duration) ease-(--ease) motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0">
              {error}
            </p>
          ) : (
            hint && <p className="mt-1.5 text-muted-foreground">{hint}</p>
          )}
        </div>
        {showCount && (
          <p
            aria-hidden
            className={cn(
              "mt-1.5 shrink-0 text-muted-foreground tabular-nums transition-colors duration-(--duration) motion-reduce:transition-none",
              left === 0 && "text-foreground",
            )}
          >
            {text.length}
            {maxLength !== undefined && ` / ${maxLength}`}
          </p>
        )}
      </div>
      {showCount && (
        <p role="status" className="sr-only">
          {left <= nearlyFull && `${left} characters left`}
        </p>
      )}
    </div>
  );
}

function growsByItself() {
  return CSS.supports("field-sizing", "content");
}

/** Sets the height to the text's. The minimum and maximum still apply. */
function fit(input: HTMLTextAreaElement | null) {
  if (!input || growsByItself()) return;
  input.style.height = "auto";
  const border = input.offsetHeight - input.clientHeight;
  input.style.height = `${input.scrollHeight + border}px`;
}

function shake(element: HTMLElement | null) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element?.animate(
    { translate: ["0", "-5px", "5px", "-3px", "2px", "0"] },
    { duration: 200, easing: "ease-out" },
  );
}
