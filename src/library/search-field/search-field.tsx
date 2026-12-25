"use client";

import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

export interface SearchFieldProps extends Omit<
  ComponentProps<"input">,
  "type" | "size"
> {
  /** What is being searched, for screen readers. */
  label?: string;
  /** Starts as an icon and opens out when it's needed. Off, it is always open. */
  collapsible?: boolean;
  /** A key that jumps to the field from anywhere on the page, shown as a hint. */
  shortcut?: "/" | "mod+k";
  /** Styles the outer element. The rest of the props go to the input. */
  className?: string;
}

export function SearchField({
  label = "Search",
  collapsible = true,
  shortcut,
  className,
  ref,
  value,
  defaultValue,
  disabled,
  placeholder = "Search",
  "aria-label": ariaLabel = label,
  onChange,
  onKeyDown,
  onInvalid,
  onFocus,
  onBlur,
  ...props
}: SearchFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [typed, setTyped] = useState(String(defaultValue ?? ""));
  const text = value === undefined ? typed : String(value);
  const [wanted, setWanted] = useState(false);
  /** Opened or closed from the keyboard, it moves at once. */
  const [instant, setInstant] = useState(false);
  // A field with something in it never hides it.
  const open = !collapsible || wanted || text !== "";
  const apple = useSyncExternalStore(
    noChanges,
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => false,
  );

  useImperativeHandle(ref, () => input.current as HTMLInputElement, []);
  useLayoutEffect(() => watchValue(input.current, setTyped), []);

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

  function expand(byKeyboard: boolean) {
    // The field has to be on show before it can take focus.
    flushSync(() => {
      setWanted(true);
      if (!open) setInstant(byKeyboard);
    });
    input.current?.focus();
  }

  function collapse(byKeyboard: boolean) {
    setWanted(false);
    setInstant(byKeyboard);
  }

  const jump = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.repeat) return;
    if (input.current?.matches(":disabled")) return;
    const mod = event.metaKey || event.ctrlKey;
    if (shortcut === "/") {
      if (event.key !== "/" || mod || event.altKey) return;
      if (isEditable(event.target)) return;
      // Browsers send a keydown without a key when they fill in a form.
    } else if (event.key?.toLowerCase() !== "k" || !mod) {
      return;
    }
    event.preventDefault();
    expand(true);
    input.current?.select();
  });
  useEffect(() => {
    if (!shortcut) return;
    const listen = (event: KeyboardEvent) => jump(event);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, [shortcut]);

  function clear() {
    if (!input.current) return;
    // Focus first: an empty field without it closes.
    input.current.focus();
    type(input.current, "");
  }

  const keys = shortcut === "/" ? "/" : apple ? "⌘K" : "Ctrl K";
  const hint = shortcut && (
    <kbd
      aria-hidden
      className="pointer-events-none rounded-sm border border-border bg-muted px-1.5 font-base text-sm whitespace-nowrap text-muted-foreground pointer-coarse:hidden"
    >
      {keys}
    </kbd>
  );

  return (
    <div className={cn("w-full", className)}>
      <div
        className={cn(
          "relative h-11 rounded-lg border border-input bg-card text-card-foreground transition-[width,border-color] duration-(--duration) ease-(--ease) has-[input:disabled]:opacity-50 has-[input:focus]:border-foreground motion-reduce:transition-[border-color] motion-reduce:duration-150 forced-colors:has-[input:focus]:outline-2",
          open ? "w-full" : "w-11 overflow-hidden",
          instant && "transition-none",
          !open && shortcut === "/" && "pointer-fine:w-19",
          !open && shortcut === "mod+k" && "pointer-fine:w-26",
        )}
      >
        <input
          {...props}
          ref={input}
          type="search"
          aria-label={ariaLabel}
          aria-keyshortcuts={
            shortcut === "mod+k" ? "Control+K Meta+K" : shortcut
          }
          placeholder={placeholder}
          value={value}
          defaultValue={defaultValue}
          disabled={disabled}
          onChange={(event) => {
            setTyped(event.target.value);
            onChange?.(event);
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented || event.key !== "Escape") return;
            // While writing in some languages it only closes the suggestions.
            if (event.nativeEvent.isComposing || event.keyCode === 229) return;
            if (text !== "") {
              event.preventDefault();
              clear();
            } else if (collapsible) {
              event.preventDefault();
              flushSync(() => collapse(true));
              opener.current?.focus();
            }
          }}
          onInvalid={(event) => {
            // The browser can only point at a field that is on show.
            flushSync(() => setWanted(true));
            onInvalid?.(event);
          }}
          onFocus={(event) => {
            setWanted(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            // Switching to another window blurs it too, but it keeps its place.
            if (document.activeElement !== input.current) collapse(false);
          }}
          className={cn(
            "h-full w-full min-w-0 rounded-[inherit] bg-transparent pr-11 pl-11 text-base placeholder:text-muted-foreground focus:outline-hidden disabled:cursor-not-allowed [&::-webkit-search-cancel-button]:hidden",
            !open && "invisible",
          )}
        />
        {open ? (
          <>
            <Glass />
            {text === "" ? (
              hint && (
                <span
                  className={cn(
                    "pointer-events-none absolute inset-y-0 right-2.5 flex items-center",
                    wanted && "hidden",
                  )}
                >
                  {hint}
                </span>
              )
            ) : (
              <button
                type="button"
                aria-label="Clear search"
                disabled={disabled}
                onClick={clear}
                className="absolute top-1 right-1 grid size-[34px] pointer-coarse:after:absolute pointer-coarse:after:-inset-[5px] cursor-pointer place-items-center rounded-md text-muted-foreground transition-[scale,opacity,color,background-color] duration-150 ease-(--ease) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed motion-safe:enabled:active:scale-95 motion-reduce:transition-[opacity,color,background-color] motion-reduce:duration-150 starting:scale-90 starting:opacity-0"
              >
                <svg aria-hidden viewBox="0 0 16 16" className="size-4">
                  <path
                    d="m4 4 8 8M12 4l-8 8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            )}
          </>
        ) : (
          <button
            ref={opener}
            type="button"
            aria-label={ariaLabel}
            aria-expanded={false}
            disabled={disabled}
            // A click without a count comes from Enter or Space.
            onClick={(event) => expand(event.detail === 0)}
            className="absolute inset-0 flex cursor-pointer items-center justify-end rounded-[inherit] pr-2.5 transition-colors duration-(--duration) ease-(--ease) hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed motion-reduce:duration-150"
          >
            <Glass />
            {hint}
          </button>
        )}
      </div>
    </div>
  );
}

function Glass() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      className="pointer-events-none absolute top-[11px] left-[11px] size-5 text-muted-foreground"
    >
      <path
        d="M9 15A6 6 0 1 0 9 3a6 6 0 0 0 0 12Zm4.5-1.5L17 17"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function noChanges() {
  return () => {};
}

function isEditable(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches("input, textarea, select"))
  );
}

/** Changes the text as typing would, so onChange and the form hear about it. */
function type(input: HTMLInputElement, text: string) {
  Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set?.call(input, text);
  input.dispatchEvent(new Event("input", { bubbles: true }));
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
