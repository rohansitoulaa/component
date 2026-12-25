"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

export interface CodeInputProps extends Omit<
  ComponentProps<"input">,
  | "type"
  | "size"
  | "value"
  | "defaultValue"
  | "minLength"
  | "maxLength"
  | "pattern"
> {
  /** What the code is. */
  label?: ReactNode;
  /** How many digits the code has. */
  length?: 4 | 6;
  /** The digits so far, when the parent keeps the state. */
  value?: string;
  /** The starting digits, when the field keeps its own. */
  defaultValue?: string;
  /** Called with the digits after every change. */
  onValueChange?: (code: string) => void;
  /** Called with the code when the last digit is in. */
  onComplete?: (code: string) => void;
  /** Help shown under the boxes. An error takes its place. */
  hint?: ReactNode;
  /** What's wrong with the code. A new one shakes the boxes once, and typing again starts over. */
  error?: string;
  /** Shows a star after the label when `required` is set. Turn it off where `required` comes and goes. */
  requiredMark?: boolean;
  /** The code was right. Colours the boxes and locks them. */
  confirmed?: boolean;
  /** Shown with a tick once the code is confirmed. */
  confirmedLabel?: string;
  /** Styles the outer element. The rest of the props go to the input. */
  className?: string;
}

export function CodeInput({
  label = "Code",
  length = 6,
  value,
  defaultValue = "",
  onValueChange,
  onComplete,
  hint,
  error,
  confirmed = false,
  confirmedLabel = "Code accepted",
  className,
  id,
  ref,
  readOnly,
  onChange,
  onPaste,
  onSelect,
  onFocus,
  onBlur,
  "aria-describedby": describedBy,
  requiredMark = true,
  ...props
}: CodeInputProps) {
  const ownId = useId();
  const inputId = id ?? ownId;
  const messageId = `${ownId}-message`;
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState(defaultValue);
  const code = toDigits(value ?? typed, length);
  const [initial] = useState(code);
  const [focused, setFocused] = useState(false);
  const [allSelected, setAllSelected] = useState(false);
  /** The digits are known to be wrong, so the next one starts over. */
  const wrong = useRef(false);

  useImperativeHandle(ref, () => input.current as HTMLInputElement, []);
  useLayoutEffect(() => watchValue(input.current, setTyped), []);

  function change(next: string) {
    wrong.current = false;
    const save = () => {
      setTyped(next);
      onValueChange?.(next);
    };
    if (next.length < length || next === code) return save();
    // The field has to hold the code by then, so onComplete can send the form.
    flushSync(save);
    onComplete?.(next);
  }

  const reset = useEffectEvent(() => {
    setTyped(initial);
    if (code !== initial) onValueChange?.(initial);
  });
  useEffect(() => {
    const form = input.current?.form;
    let timer: ReturnType<typeof setTimeout>;
    // Later, because the page may still call the reset off.
    function onReset(event: Event) {
      timer = setTimeout(() => {
        if (!event.defaultPrevented) reset();
      });
    }
    form?.addEventListener("reset", onReset);
    return () => {
      clearTimeout(timer);
      form?.removeEventListener("reset", onReset);
    };
  }, []);

  // An error that is there from the start doesn't shake. The digits stay
  // readable, selected, so the next one typed replaces them all.
  const lastError = useRef(error);
  useEffect(() => {
    if (error && error !== lastError.current) {
      shake(box.current);
      if (document.activeElement === input.current) input.current?.select();
    }
    lastError.current = error;
    wrong.current = Boolean(error);
  }, [error]);

  const next = Math.min(code.length, length - 1);

  return (
    <div className={cn("w-full text-left", className)}>
      <style href="code-input" precedence="component">
        {`@keyframes code-input-caret { 50% { opacity: 0 } }`}
      </style>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium">
          {label}
          {props.required && requiredMark && <span aria-hidden> *</span>}
        </label>
      )}
      <div
        ref={box}
        className="relative w-fit max-w-full rounded-lg has-[input:disabled]:opacity-50 forced-colors:has-[input:focus]:outline-2"
      >
        <div aria-hidden className="flex gap-2">
          {Array.from({ length }, (_, index) => {
            const digit = code[index];
            const active =
              focused && !confirmed && (allSelected || index === next);
            return (
              <span
                key={index}
                className={cn(
                  "grid h-13 w-11 min-w-0 shrink place-items-center rounded-lg border border-input bg-card text-xl font-medium text-card-foreground tabular-nums transition-colors duration-150 ease-(--ease) motion-reduce:duration-150",
                  // The boxes come in two halves, as people read a code.
                  index === length / 2 && "ml-2",
                  error && "border-destructive",
                  active && "border-foreground",
                  confirmed && "border-primary text-primary",
                )}
                style={{
                  transitionDelay: confirmed ? `${index * 25}ms` : "0s",
                }}
              >
                {digit ? (
                  <span
                    key={digit}
                    className="transition-[scale,opacity] duration-150 ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:scale-90 starting:opacity-0"
                  >
                    {digit}
                  </span>
                ) : (
                  active && (
                    <span className="h-6 w-px animate-[code-input-caret_1s_steps(1)_infinite] bg-foreground motion-reduce:animate-none" />
                  )
                )}
              </span>
            );
          })}
        </div>
        {/* One real input lies over the boxes, so pasting, autofill and screen
            readers work as in any other field. */}
        <input
          {...props}
          ref={input}
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete={props.autoComplete ?? "one-time-code"}
          pattern={`\\d{${length}}`}
          title={props.title ?? `${length} digits`}
          value={code}
          readOnly={readOnly || confirmed}
          onChange={(event) => {
            onChange?.(event);
            change(toDigits(event.target.value, length));
          }}
          onPaste={(event) => {
            onPaste?.(event);
            if (event.defaultPrevented || readOnly || confirmed) return;
            const pasted = toDigits(
              event.clipboardData.getData("text"),
              length,
            );
            event.preventDefault();
            if (pasted) type(event.currentTarget, pasted);
          }}
          onSelect={(event) => {
            onSelect?.(event);
            const { selectionStart, selectionEnd, value } = event.currentTarget;
            const all =
              value !== "" &&
              selectionStart === 0 &&
              selectionEnd === value.length;
            setAllSelected(all);
            if (all) return;
            // The boxes only show a caret after the last digit, so keep it there.
            if (wrong.current) {
              event.currentTarget.select();
            } else if (selectionStart !== value.length) {
              event.currentTarget.setSelectionRange(value.length, value.length);
            }
          }}
          onFocus={(event) => {
            onFocus?.(event);
            setFocused(true);
            if (wrong.current) event.currentTarget.select();
          }}
          onBlur={(event) => {
            onBlur?.(event);
            setFocused(false);
          }}
          aria-invalid={error ? true : props["aria-invalid"]}
          aria-describedby={joinIds(
            describedBy,
            (error || hint || confirmed) && messageId,
          )}
          className="absolute inset-0 size-full cursor-text bg-transparent text-base text-transparent caret-transparent opacity-0 focus:outline-hidden disabled:cursor-not-allowed"
        />
      </div>
      <div
        id={messageId}
        aria-live="polite"
        className="text-sm text-pretty wrap-anywhere"
      >
        {confirmed ? (
          <p className="mt-1.5 flex items-center gap-1.5 text-primary">
            <svg aria-hidden viewBox="0 0 16 16" className="size-4 shrink-0">
              <path
                d="m3 8.5 3.5 3.5L13 5"
                pathLength={1}
                strokeDasharray={1}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-[stroke-dashoffset] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:[stroke-dashoffset:1] motion-reduce:starting:opacity-0 motion-reduce:starting:[stroke-dashoffset:0]"
              />
            </svg>
            {confirmedLabel}
          </p>
        ) : error ? (
          <p className="mt-1.5 text-destructive transition-[opacity,translate] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:-translate-y-1 starting:opacity-0">
            {error}
          </p>
        ) : (
          hint && <p className="mt-1.5 text-muted-foreground">{hint}</p>
        )}
      </div>
    </div>
  );
}

function toDigits(text: string, length: number) {
  return text.replaceAll(/\D/g, "").slice(0, length);
}

/** Changes the text as typing would, so onChange and the form hear about it. */
function type(input: HTMLInputElement, text: string) {
  Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set?.call(input, text);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

function shake(element: HTMLElement | null) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element?.animate(
    { translate: ["0", "-5px", "5px", "-3px", "2px", "0"] },
    { duration: 200, easing: "ease-out" },
  );
}

/** Plain, because cn drops an id that looks like a class it knows. */
function joinIds(...ids: unknown[]) {
  return ids.filter(Boolean).join(" ") || undefined;
}

/** Also hears about a value set from code, as form libraries do. */
function watchValue(
  input: HTMLInputElement | null,
  onSet: (value: string) => void,
) {
  // React keeps its own one here, so call that and put it back after.
  const own = input && Object.getOwnPropertyDescriptor(input, "value");
  if (!own) return;
  Object.defineProperty(input, "value", {
    ...own,
    set(next: string) {
      own.set?.call(input, next);
      onSet(input.value);
    },
  });
  return () => {
    Object.defineProperty(input, "value", own);
  };
}
