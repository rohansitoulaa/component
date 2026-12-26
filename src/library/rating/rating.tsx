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
  type MouseEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const sizes = { sm: "size-5", md: "size-7", lg: "size-9" };

const words = {
  stars: (value: number, max: number) =>
    `${value} ${value === 1 ? "star" : "stars"} of ${max}`,
  /** Read out for stars that are only shown. */
  shown: (value: string, max: number) => `${value} out of ${max}`,
  clear: "Clear",
};

export type RatingTexts = typeof words;

export interface RatingProps extends Omit<
  ComponentProps<"fieldset">,
  "value" | "defaultValue" | "onChange" | "children"
> {
  /** What the stars are for. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** The stars, when the parent keeps them. Zero means none yet. Shown ones may have a fraction. */
  value?: number;
  /** The stars it starts with. */
  defaultValue?: number;
  /** Called with the new number, or with 0 once it is cleared. */
  onValueChange?: (value: number) => void;
  /** Only shows the stars, to the nearest half. */
  readOnly?: boolean;
  /** How many stars there are. */
  max?: number;
  /** What each star means, from the first to the last. Shown beside them. */
  meanings?: readonly string[];
  /** Asks for a star before the form can be sent. */
  required?: boolean;
  /** Help shown under the stars. An error takes its place. */
  hint?: ReactNode;
  /** What's wrong. A new one shakes the stars once. */
  error?: string;
  /** Shows a star after the label when `required` is set. Turn it off where `required` comes and goes. */
  requiredMark?: boolean;
  /** How big the stars are. */
  size?: "sm" | "md" | "lg";
  /** The language of the number, such as "de-DE" for 4,3. */
  locale?: string;
  /** Any of the words, to change or translate them. */
  texts?: Partial<RatingTexts>;
}

export function Rating({
  label,
  value,
  defaultValue = 0,
  onValueChange,
  readOnly = false,
  max = 5,
  meanings,
  required = false,
  hint,
  error,
  requiredMark = true,
  size = "md",
  locale = "en-GB",
  texts,
  name,
  form,
  disabled,
  className,
  ref,
  "aria-label": ariaLabel,
  "aria-describedby": describedBy,
  ...props
}: RatingProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const labelId = `${id}-label`;
  const text = { ...words, ...texts };
  const group = useRef<HTMLFieldSetElement>(null);
  const row = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => group.current as HTMLFieldSetElement, []);

  const [own, setOwn] = useState(defaultValue);
  const chosen = value ?? own;
  const [initial] = useState(chosen);
  /** The star under the mouse. */
  const [pointed, setPointed] = useState(0);

  function change(next: number) {
    if (next === chosen) return;
    setOwn(next);
    onValueChange?.(next);
  }

  // The browser resets the radios by itself. A parent may keep its value.
  const match = useEffectEvent(() => {
    for (const input of group.current?.querySelectorAll("input") ?? []) {
      input.checked = Number(input.value) === chosen;
    }
  });
  // A star that was picked before the scripts came is marked, but not here.
  const adopt = useEffectEvent(() => {
    const early = group.current?.querySelector<HTMLInputElement>(":checked");
    if (early) change(Number(early.value));
  });
  useLayoutEffect(() => adopt(), []);

  const reset = useEffectEvent(() => change(initial));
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
        // Later, because the page may still call the reset off.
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
  }, [form, readOnly]);

  // An error that is there from the start doesn't shake.
  const lastError = useRef(error);
  useEffect(() => {
    if (error && error !== lastError.current) shake(row.current);
    lastError.current = error;
  }, [error]);

  const numbers = Array.from({ length: max }, (_, index) => index + 1);

  if (readOnly) {
    const shown = Math.min(max, Math.max(0, chosen));
    const number = new Intl.NumberFormat(locale, {
      maximumFractionDigits: 1,
    }).format(shown);
    return (
      <div className={cn("text-start", className)}>
        {label && (
          <p id={labelId} className="mb-1.5 text-sm font-medium wrap-anywhere">
            {label}
          </p>
        )}
        <div className="flex items-center gap-2">
          <span
            role="img"
            aria-label={text.shown(number, max)}
            aria-describedby={joinIds(describedBy, label && labelId)}
            className="flex gap-0.5"
          >
            {numbers.map((each) => (
              <Star
                key={each}
                part={getPart(shown, each)}
                className={sizes[size]}
              />
            ))}
          </span>
          <span
            aria-hidden
            className={cn("font-medium tabular-nums", numberSizes[size])}
          >
            {number}
          </span>
        </div>
      </div>
    );
  }

  const lit = pointed || chosen;

  return (
    <fieldset
      {...props}
      ref={group}
      form={form}
      disabled={disabled}
      role="radiogroup"
      aria-label={label ? undefined : ariaLabel}
      aria-required={required || undefined}
      aria-invalid={error ? true : undefined}
      aria-describedby={joinIds(describedBy, (error || hint) && messageId)}
      className={cn("min-w-0 text-start disabled:opacity-50", className)}
    >
      {label && (
        <legend className="mb-1.5 text-sm font-medium wrap-anywhere">
          {label}
          {required && requiredMark && <span aria-hidden> *</span>}
        </legend>
      )}
      <div className="flex flex-wrap items-center gap-x-2">
        <div
          ref={row}
          onPointerLeave={() => setPointed(0)}
          // Half the room around a star belongs to it, so there are no gaps.
          className="-ms-2 flex"
        >
          {numbers.map((each) => (
            <label
              key={each}
              onPointerMove={(event) => {
                if (event.pointerType === "mouse" && !disabled) {
                  setPointed(each);
                }
              }}
              className="group relative grid h-11 min-w-9 shrink cursor-pointer touch-manipulation place-items-center rounded-md px-1 select-none [-webkit-tap-highlight-color:transparent] has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring has-disabled:cursor-not-allowed pointer-coarse:min-w-11"
            >
              <input
                type="radio"
                name={name ?? id}
                form={form}
                value={each}
                checked={chosen === each}
                required={required}
                aria-label={joinWords(
                  text.stars(each, max),
                  meanings?.[each - 1],
                )}
                onClick={pop}
                onChange={() => {
                  setPointed(0);
                  change(each);
                }}
                className="absolute inset-0 z-10 m-0 size-full cursor-[inherit] appearance-none opacity-0"
              />
              <Star
                part={each <= lit ? 1 : 0}
                className={cn(
                  sizes[size],
                  "transition-[scale] duration-(--duration) ease-(--ease) motion-safe:group-active:scale-90 motion-reduce:transition-none",
                )}
              />
            </label>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {/* The stars say it too, but a word is quicker and needs no colour.
              All of them lie here, so nothing moves when it changes. */}
          <span aria-hidden className="grid text-base tabular-nums">
            {numbers.map((each) => (
              <span
                key={each}
                className={cn(
                  "col-start-1 row-start-1",
                  each !== lit && "invisible",
                )}
              >
                {meanings?.[each - 1] ?? `${each} / ${max}`}
              </span>
            ))}
          </span>
          {!required && (
            <button
              type="button"
              onClick={() => {
                // This button goes away, so the focus moves to the stars.
                group.current?.querySelector("input")?.focus();
                change(0);
              }}
              className={cn(
                "h-11 cursor-pointer touch-manipulation rounded-md px-2 text-sm font-medium text-muted-foreground transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed motion-reduce:duration-150 noscript:hidden",
                // Its room stays, so nothing moves when it comes.
                chosen === 0 && "invisible",
              )}
            >
              {text.clear}
            </button>
          )}
        </div>
      </div>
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
    </fieldset>
  );
}

const numberSizes = { sm: "text-sm", md: "text-base", lg: "text-lg" };

/** An outline that is filled, so full and empty differ in shape and not only
    in colour. Half is the left half, or the right one where people read that way. */
function Star({ part, className }: { part: 0 | 0.5 | 1; className?: string }) {
  const shape =
    "m10 1.8 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z";
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      strokeWidth="1.25"
      strokeLinejoin="round"
      className={cn("shrink-0 rtl:-scale-x-100", className)}
    >
      <path d={shape} className="fill-none stroke-muted-foreground" />
      <path
        d={shape}
        className={cn(
          "fill-primary stroke-primary transition-opacity duration-100 ease-(--ease)",
          part === 0 && "opacity-0",
          part === 0.5 && "[clip-path:inset(0_50%_0_0)]",
        )}
      />
    </svg>
  );
}

function getPart(value: number, star: number) {
  const part = Math.round((value - star + 1) * 2) / 2;
  return part >= 1 ? 1 : part > 0 ? 0.5 : 0;
}

/** The star answers to a press. Arrow keys change it often, so they don't. */
function pop(event: MouseEvent<HTMLInputElement>) {
  if (event.detail === 0) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  event.currentTarget.nextElementSibling?.animate(
    { scale: ["0.9", "1.15", "1"] },
    { duration: 200, easing: "ease-out" },
  );
}

function shake(element: HTMLElement | null) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element?.animate(
    { translate: ["0", "-5px", "5px", "-3px", "2px", "0"] },
    { duration: 200, easing: "ease-out" },
  );
}

const joinWords = (...parts: (string | undefined)[]) =>
  parts.filter(Boolean).join(", ");

/** Plain, because cn drops an id that looks like a class it knows. */
function joinIds(...ids: unknown[]) {
  return ids.filter(Boolean).join(" ") || undefined;
}
