"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import {
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

/** The track is 56px wide with 4px of padding around a 20px drop. */
const travel = 28;

export interface LiquidSwitchProps extends Omit<
  ComponentProps<"button">,
  "value" | "onClick"
> {
  /** On or off, when the parent keeps the state. */
  checked?: boolean;
  /** The starting state, when the switch keeps its own. */
  defaultChecked?: boolean;
  /** Called with the new state. */
  onCheckedChange?: (checked: boolean) => void;
}

export function LiquidSwitch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  name,
  disabled,
  className,
  form,
  ref,
  ...props
}: LiquidSwitchProps) {
  const [ownChecked, setOwnChecked] = useState(defaultChecked);
  const on = checked ?? ownChecked;
  const [initial] = useState(on);
  const button = useRef<HTMLButtonElement>(null);

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  function change(next: boolean) {
    setOwnChecked(next);
    onCheckedChange?.(next);
  }

  // Resetting the form puts the switch back, as it does a checkbox.
  const reset = useEffectEvent(() => {
    if (on !== initial) change(initial);
  });
  useEffect(() => {
    const owner = button.current?.form;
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
  const reducedMotion = useReducedMotion();
  const filterId = useId();

  // Two circles make one drop. The tail follows late, and the filter fills the
  // space between them.
  const head = useMotionValue(on ? travel : 0);
  const tail = useMotionValue(on ? travel : 0);

  useEffect(() => {
    const target = on ? travel : 0;
    if (reducedMotion) {
      head.set(target);
      tail.set(target);
      return;
    }
    const moves = [
      animate(head, target, { type: "spring", stiffness: 380, damping: 30 }),
      animate(tail, target, { type: "spring", stiffness: 130, damping: 20 }),
    ];
    return () => moves.forEach((move) => move.stop());
  }, [on, reducedMotion, head, tail]);

  return (
    <>
      <button
        {...props}
        ref={button}
        form={form}
        type="button"
        role="switch"
        aria-checked={on}
        disabled={disabled}
        onClick={() => change(!on)}
        className={cn(
          "relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border transition-colors duration-[calc(var(--duration)*2)] ease-(--ease) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
          on
            ? "border-primary bg-primary forced-colors:bg-[Highlight]"
            : "border-muted-foreground bg-muted",
          className,
        )}
      >
        <svg
          aria-hidden
          viewBox="0 0 56 28"
          className={cn(
            "absolute -inset-px h-7 w-14",
            on
              ? "fill-primary-foreground forced-colors:fill-[HighlightText]"
              : "fill-muted-foreground forced-colors:fill-[ButtonText]",
          )}
        >
          <filter
            id={filterId}
            filterUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="56"
            height="28"
          >
            <feGaussianBlur stdDeviation="2.5" />
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
          </filter>
          <g filter={`url(#${filterId})`}>
            <motion.circle cx="14" cy="14" r="10" style={{ x: head }} />
            <motion.circle cx="14" cy="14" r="7" style={{ x: tail }} />
          </g>
        </svg>
      </button>
      {name && on && (
        <input
          type="hidden"
          name={name}
          value="on"
          form={form}
          disabled={disabled}
        />
      )}
    </>
  );
}
