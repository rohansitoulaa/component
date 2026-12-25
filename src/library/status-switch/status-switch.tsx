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

const sizes = {
  sm: { button: "min-h-9 gap-2 px-3 py-1", detail: "px-3" },
  md: { button: "min-h-11 gap-3 px-4 py-2", detail: "px-4" },
  lg: { button: "min-h-13 gap-4 px-5 py-2 text-base", detail: "px-5" },
};

export interface StatusSwitchProps extends Omit<
  ComponentProps<"button">,
  "value" | "children" | "onClick"
> {
  /** What is being switched. */
  label: ReactNode;
  /** On or off, when the parent keeps the state. */
  checked?: boolean;
  /** The starting state, when the switch keeps its own. */
  defaultChecked?: boolean;
  /** Called with the state asked for. Return a promise to show saving until it settles. */
  onCheckedChange?: (checked: boolean) => void | PromiseLike<unknown>;
  /** The word shown while on. */
  onLabel?: string;
  /** The word shown while off. */
  offLabel?: string;
  /** The word shown while saving. */
  savingLabel?: string;
  /** Shown when saving fails. The switch stays where it was. */
  errorLabel?: string;
  /** Height, padding and text size. */
  size?: "sm" | "md" | "lg";
  /** Shows the word for the state beside the switch. */
  showState?: boolean;
  /** A line under the switch, such as how long it has been off. */
  detail?: ReactNode;
}

export function StatusSwitch({
  label,
  checked,
  defaultChecked = false,
  onCheckedChange,
  onLabel = "On",
  offLabel = "Off",
  savingLabel = "Saving",
  errorLabel = "That didn't save. Try again.",
  size = "md",
  showState = true,
  detail,
  name,
  disabled,
  className,
  form,
  ref,
  "aria-describedby": describedBy,
  ...props
}: StatusSwitchProps) {
  const id = useId();
  const [ownChecked, setOwnChecked] = useState(defaultChecked);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const resetLater = useRef(false);
  const button = useRef<HTMLButtonElement>(null);
  const on = checked ?? ownChecked;
  const [initial] = useState(on);
  const [last, setLast] = useState({ on, failed });
  const state = saving ? "saving" : on ? "on" : "off";

  if (last.on !== on || last.failed !== failed) {
    setLast({ on, failed });
    // Moved from outside, so an error from before says nothing any more. One
    // that arrives together with the move is new and stays.
    if (last.on !== on && last.failed) setFailed(false);
  }

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  // The switch moves once the change is saved, never before.
  async function change(next: boolean) {
    setFailed(false);
    try {
      const result = onCheckedChange?.(next);
      if (typeof result?.then === "function") {
        setSaving(true);
        await result;
      }
      setOwnChecked(next);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  const reset = useEffectEvent(() => {
    // Two saves at once could finish in the wrong order.
    if (saving) {
      resetLater.current = true;
      return;
    }
    if (on !== initial) void change(initial);
  });
  useEffect(() => {
    if (saving || !resetLater.current) return;
    resetLater.current = false;
    reset();
  }, [saving]);
  useEffect(() => {
    const owner = button.current?.form;
    if (!owner) return;
    let timer: ReturnType<typeof setTimeout>;
    function onReset(event: Event) {
      // Later, once every listener has had the chance to cancel the reset.
      timer = setTimeout(() => {
        if (!event.defaultPrevented) reset();
      });
    }
    owner.addEventListener("reset", onReset);
    return () => {
      clearTimeout(timer);
      owner.removeEventListener("reset", onReset);
    };
  }, [form]);

  const words = { on: onLabel, off: offLabel, saving: savingLabel };

  return (
    <span className="inline-flex max-w-full flex-col items-start gap-1 text-left">
      <button
        {...props}
        ref={button}
        form={form}
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={`${id}-label`}
        // Plain, because cn drops an id that looks like a class it knows.
        aria-describedby={[describedBy, `${id}-detail`]
          .filter(Boolean)
          .join(" ")}
        aria-busy={saving || undefined}
        disabled={disabled}
        onClick={() => {
          if (!saving) void change(!on);
        }}
        className={cn(
          "inline-flex max-w-full cursor-pointer items-center rounded-xl border border-border bg-card text-sm font-semibold text-card-foreground transition-colors duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring enabled:hover:bg-accent enabled:hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-progress motion-reduce:duration-150",
          sizes[size].button,
          className,
        )}
      >
        <span
          id={`${id}-label`}
          className="min-w-0 text-left text-pretty wrap-anywhere"
        >
          {label}
        </span>
        <span
          aria-hidden
          className={cn(
            "inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-[3px] transition-colors duration-(--duration) ease-(--ease) motion-reduce:duration-150",
            state === "on"
              ? "border-primary bg-primary forced-colors:bg-[Highlight]"
              : state === "off"
                ? "border-destructive bg-card"
                : "border-muted-foreground bg-muted",
          )}
        >
          {/* A tick, a bar or a turning arc, so the state is a shape too. */}
          <svg
            viewBox="0 0 16 16"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn(
              "size-4 rounded-full transition-[translate,background-color] duration-300 ease-[cubic-bezier(0.3,1.35,0.5,1)] motion-reduce:transition-[background-color] motion-reduce:duration-150",
              {
                on: "translate-x-5 bg-primary-foreground stroke-primary",
                saving: "translate-x-2.5 bg-muted-foreground stroke-card",
                off: "bg-destructive stroke-destructive-foreground",
              }[state],
            )}
          >
            {state === "on" && <path d="m5 8.5 2 2L11 6" />}
            {state === "off" && <path d="M5.5 8h5" />}
            {state === "saving" && (
              <path
                d="M8 4.5A3.5 3.5 0 1 1 4.5 8"
                className="origin-center animate-spin motion-reduce:animate-none"
              />
            )}
          </svg>
        </span>
        {/* All three words share one cell, so the button keeps its width. */}
        {showState && (
          <span
            aria-hidden
            className="grid max-w-2/5 shrink-0 items-center overflow-hidden text-left wrap-anywhere"
          >
            {(["on", "saving", "off"] as const).map((key, index) => (
              <span
                key={key}
                className={cn(
                  "col-start-1 row-start-1 transition-[translate,opacity] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150",
                  key === "off" && "text-destructive",
                  key !== state && "opacity-0",
                  key !== state &&
                    (index < ["on", "saving", "off"].indexOf(state)
                      ? "-translate-y-full"
                      : "translate-y-full"),
                )}
              >
                {words[key]}
              </span>
            ))}
          </span>
        )}
      </button>
      <span
        id={`${id}-detail`}
        className={cn(
          "max-w-full text-sm text-pretty wrap-anywhere text-muted-foreground empty:hidden",
          sizes[size].detail,
        )}
      >
        {failed ? (
          <span className="text-destructive">{errorLabel}</span>
        ) : (
          detail
        )}
      </span>
      {/* Always here, because screen readers miss a region that arrives with
          its text. */}
      <span role="status" className="sr-only">
        {saving ? savingLabel : failed && errorLabel}
      </span>
      {name && on && (
        <input
          type="hidden"
          name={name}
          value="on"
          form={form}
          disabled={disabled}
        />
      )}
    </span>
  );
}
