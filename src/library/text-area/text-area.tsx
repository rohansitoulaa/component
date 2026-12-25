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
import { cn } from "@/lib/utils";

/** Screen readers hear the count from this many characters left. */
const nearlyFull = 20;
/** How long it takes to reach a new height, in milliseconds. */
const growTime = 150;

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
  /** Shows a star after the label when `required` is set. Turn it off where `required` comes and goes. */
  requiredMark?: boolean;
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
  requiredMark = true,
  ...props
}: TextAreaProps) {
  const ownId = useId();
  const inputId = id ?? ownId;
  const messageId = `${ownId}-message`;
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  /** How tall the box was, or is on its way to. */
  const height = useRef(0);
  const growing = useRef<Animation>(undefined);
  const [typed, setTyped] = useState(String(defaultValue ?? ""));
  const text = value === undefined ? typed : String(value);

  useImperativeHandle(ref, () => input.current as HTMLTextAreaElement, []);
  useLayoutEffect(() => watchValue(input.current, setTyped), []);

  // An error that is there from the start doesn't shake.
  const lastError = useRef(error);
  useEffect(() => {
    if (error && error !== lastError.current) shake(box.current);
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

  // The text has its new height at once, so it never scrolls or waits. Only the
  // box around it takes a moment to follow.
  useLayoutEffect(() => {
    if (!box.current) return;
    const from = isRunning(growing.current)
      ? box.current.getBoundingClientRect().height
      : height.current;
    growing.current?.cancel();
    fit(input.current);
    const to = box.current.offsetHeight;
    height.current = to;
    if (from === 0 || from === to) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    growing.current = box.current.animate(
      { height: [`${from}px`, `${to}px`] },
      { duration: growTime, easing: "ease-out" },
    );
  }, [text]);
  // A new width or number of rows changes the height too, without easing.
  useEffect(() => {
    if (!box.current) return;
    let width = 0;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width !== width) {
        width = entry.contentRect.width;
        fit(input.current);
      }
      if (box.current && !isRunning(growing.current)) {
        height.current = box.current.offsetHeight;
      }
    });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const left = maxLength === undefined ? Infinity : maxLength - text.length;

  return (
    <div className={cn("w-full text-left", className)}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium">
          {label}
          {props.required && requiredMark && <span aria-hidden> *</span>}
        </label>
      )}
      <div
        ref={box}
        className="overflow-clip rounded-lg border border-input bg-card text-card-foreground transition-colors duration-(--duration) ease-(--ease) has-[textarea:disabled]:opacity-50 has-[textarea:focus]:border-foreground has-[textarea[aria-invalid=true]:not(:focus)]:border-destructive motion-reduce:duration-150 forced-colors:has-[textarea:focus]:outline-2"
      >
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
          aria-describedby={joinIds(describedBy, (error || hint) && messageId)}
          // One line is 1lh. The rest is the padding.
          style={{
            minHeight: `calc(${minRows}lh + 1.25rem)`,
            maxHeight: `calc(${maxRows}lh + 1.25rem)`,
            ...props.style,
          }}
          className="block field-sizing-content w-full min-w-0 resize-none bg-transparent px-3 py-2.5 text-base placeholder:text-muted-foreground focus:outline-hidden disabled:cursor-not-allowed"
        />
      </div>
      <div className="flex justify-between gap-4 text-sm">
        <div
          id={messageId}
          aria-live="polite"
          className="min-w-0 text-pretty wrap-anywhere"
        >
          {error ? (
            <p className="mt-1.5 text-destructive transition-[opacity,translate] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:-translate-y-1 starting:opacity-0">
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
              "mt-1.5 shrink-0 text-muted-foreground tabular-nums transition-colors duration-(--duration) motion-reduce:duration-150",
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
  input.style.height = `${input.scrollHeight}px`;
}

function isRunning(animation: Animation | undefined) {
  return animation?.playState === "running";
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
  input: HTMLTextAreaElement | null,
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
