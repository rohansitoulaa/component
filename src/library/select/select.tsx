"use client";

import { Select as Base } from "@base-ui/react/select";
import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "h-9 text-sm pointer-coarse:text-base",
  md: "h-11 text-base",
  lg: "h-13 text-lg",
};

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<
  ComponentProps<"button">,
  "value" | "defaultValue" | "onChange" | "children" | "type"
> {
  /** The choices, in order. */
  options: readonly SelectOption[];
  /** What the field is for. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** Help shown under the field. An error takes its place. */
  hint?: ReactNode;
  /** What's wrong. A new one shakes the field once. */
  error?: string;
  /** Shows a star after the label when `required` is set. Turn it off where `required` comes and goes. */
  requiredMark?: boolean;
  /** Shown until something is chosen. */
  placeholder?: string;
  /** The chosen value, when the parent keeps the state. Null means none. */
  value?: string | null;
  /** The starting value, when the field keeps its own. */
  defaultValue?: string | null;
  /** Called with the new value. Null after a form reset to nothing. */
  onValueChange?: (value: string | null) => void;
  /** Asks for a choice before the form can be sent. */
  required?: boolean;
  /** What browsers may fill in, such as `country`. */
  autoComplete?: string;
  /** How tall the field is. */
  size?: "sm" | "md" | "lg";
  /** Styles the outer element. The rest of the props go to the button. */
  className?: string;
}

export function Select({
  options,
  label,
  hint,
  error,
  placeholder = "Choose one",
  value,
  defaultValue = null,
  onValueChange,
  required,
  autoComplete,
  size = "md",
  className,
  name,
  form,
  disabled,
  "aria-describedby": describedBy,
  requiredMark = true,
  ...props
}: SelectProps) {
  const messageId = `${useId()}-message`;
  const [ownValue, setOwnValue] = useState(defaultValue);
  const chosen = value === undefined ? ownValue : value;
  const [initial] = useState(chosen);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  function change(next: string | null) {
    setOwnValue(next);
    onValueChange?.(next);
  }

  // Resetting the form puts the first value back, as it does a native select.
  const reset = useEffectEvent(() => {
    if (chosen !== initial) change(initial);
  });
  useEffect(() => {
    const owner = input.current?.form;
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

  // An error that is there from the start doesn't shake.
  const lastError = useRef(error);
  useEffect(() => {
    if (error && error !== lastError.current) shake(box.current);
    lastError.current = error;
  }, [error]);

  return (
    <div className={cn("w-full text-left", className)}>
      <Base.Root
        items={options}
        value={chosen}
        onValueChange={change}
        inputRef={input}
        name={name}
        form={form}
        disabled={disabled}
        required={required}
        autoComplete={autoComplete}
      >
        {label && (
          <Base.Label className="mb-1.5 block w-fit cursor-default text-sm font-medium">
            {label}
            {required && requiredMark && <span aria-hidden> *</span>}
          </Base.Label>
        )}
        <div ref={box} className="relative">
          <Base.Trigger
            {...props}
            aria-invalid={error ? true : props["aria-invalid"]}
            aria-describedby={joinIds(
              describedBy,
              (error || hint) && messageId,
            )}
            className={cn(
              "group flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-lg border border-input bg-card px-3 text-card-foreground transition-colors duration-(--duration) ease-(--ease) select-none focus:border-foreground focus:outline-hidden disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:not-focus:border-destructive data-popup-open:border-foreground motion-reduce:duration-150",
              sizes[size],
            )}
          >
            <Base.Value
              placeholder={placeholder}
              className="truncate data-placeholder:text-muted-foreground"
            />
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              className="size-4 shrink-0 text-muted-foreground transition-[rotate] duration-(--duration) ease-(--ease) group-data-popup-open:rotate-180 motion-reduce:transition-none"
            >
              <path
                d="m4 6 4 4 4-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Base.Trigger>
        </div>
        <Base.Portal>
          <Base.Positioner
            sideOffset={6}
            alignItemWithTrigger={false}
            className="z-50 outline-none select-none"
          >
            <Base.Popup className="max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-base outline-none transition-[scale,opacity] duration-150 ease-(--ease) data-instant:transition-none motion-safe:data-ending-style:scale-95 data-ending-style:duration-100 data-ending-style:opacity-0 motion-safe:data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-opacity motion-reduce:duration-150">
              {options.length > 0 ? (
                <Options options={options} size={size} />
              ) : (
                <p
                  className={cn(
                    "px-2 py-1.5 text-muted-foreground",
                    size === "sm" ? "text-sm" : "text-base",
                  )}
                >
                  No options
                </p>
              )}
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
      <div
        id={messageId}
        aria-live="polite"
        className="text-sm text-pretty wrap-anywhere"
      >
        {error ? (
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

type Place = { top: number; height: number };

function Options({
  options,
  size,
}: {
  options: readonly SelectOption[];
  size: keyof typeof sizes;
}) {
  /** Where the highlight is, if any. It appears in place and then glides. */
  const [place, setPlace] = useState<Place>();
  /** Arrow keys move the highlight at once. The mouse makes it glide. */
  const [keyed, setKeyed] = useState(false);

  return (
    <Base.List
      onKeyDownCapture={() => setKeyed(true)}
      onPointerMoveCapture={() => setKeyed(false)}
      className="relative outline-none"
    >
      {place && (
        <span
          aria-hidden
          className={cn(
            "absolute inset-x-0 top-0 rounded-md bg-foreground/10 transition-[translate,height] duration-150 ease-(--ease) motion-reduce:transition-none forced-colors:bg-[Highlight]",
            keyed && "transition-none",
          )}
          style={{ translate: `0 ${place.top}px`, height: place.height }}
        />
      )}
      {options.map((option) => (
        <Base.Item
          key={option.value}
          value={option.value}
          label={option.label}
          disabled={option.disabled}
          render={(props, { highlighted }) => (
            <Row {...props} highlighted={highlighted} onHighlight={setPlace} />
          )}
          className={cn(
            "relative flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 outline-none data-disabled:cursor-not-allowed data-disabled:opacity-50 pointer-coarse:min-h-11 forced-colors:data-highlighted:text-[HighlightText]",
            size === "sm" ? "text-sm pointer-coarse:text-base" : "text-base",
          )}
        >
          <Base.ItemText className="min-w-0 wrap-anywhere">
            {option.label}
          </Base.ItemText>
          <Base.ItemIndicator className="shrink-0">
            <svg aria-hidden viewBox="0 0 16 16" className="size-4">
              <path
                d="m3 8.5 3.5 3.5L13 5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Base.ItemIndicator>
        </Base.Item>
      ))}
    </Base.List>
  );
}

/** An option that says where it is when it becomes the highlighted one. */
function Row({
  highlighted,
  onHighlight,
  ref,
  ...props
}: ComponentProps<"div"> & {
  highlighted: boolean;
  onHighlight: (place: Place | undefined) => void;
}) {
  const row = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!highlighted || !row.current) return;
    onHighlight({
      top: row.current.offsetTop,
      height: row.current.offsetHeight,
    });
    // The next row sets its own place before this shows.
    return () => onHighlight(undefined);
  }, [highlighted, onHighlight]);

  return (
    <div
      {...props}
      ref={(element) => {
        row.current = element;
        if (typeof ref === "function") return ref(element);
        if (ref) ref.current = element;
      }}
    />
  );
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
