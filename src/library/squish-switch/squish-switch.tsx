"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  useVelocity,
} from "motion/react";
import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

/** The track is 48px wide with 4px of padding around a 20px thumb. */
const thumb = 20;
const travel = 20;

export interface SquishSwitchProps extends Omit<
  ComponentProps<"button">,
  "value" | "onClick"
> {
  /** On or off, when the parent keeps the state. */
  checked?: boolean;
  /** The starting state, when the switch keeps its own. */
  defaultChecked?: boolean;
  /** Called with the new state. */
  onCheckedChange?: (checked: boolean) => void;
  /** How soft the thumb is. 0 is solid, 1 is very soft. */
  squish?: number;
  /** Spring stiffness. Higher values cross faster. */
  stiffness?: number;
  /** Spring damping. Lower values hit the end harder, down to a small bounce. */
  damping?: number;
}

export function SquishSwitch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  squish = 0.6,
  stiffness = 420,
  damping = 29,
  name,
  disabled,
  className,
  form,
  ref,
  ...props
}: SquishSwitchProps) {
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

  // The spring may overshoot. The part past the end becomes a squash against
  // the wall, so the thumb never leaves the track.
  const spring = useMotionValue(on ? travel : 0);
  const speed = useVelocity(spring);
  const scaleX = useTransform(() => {
    const position = spring.get();
    const past = Math.abs(position - clamp(position));
    const stretch = Math.min(Math.abs(speed.get()) / 500, 1) * 0.5;
    const squash = Math.min(past / 6, 1) * 0.6;
    return 1 + squish * (past > 0 ? -squash : stretch);
  });
  const scaleY = useTransform(() => 1 - (scaleX.get() - 1) * 0.6);
  const x = useTransform(() => {
    const position = spring.get();
    const inside = clamp(position);
    // Scaling is centred, so move the thumb to keep its edge on the wall.
    const gap = (thumb * (1 - scaleX.get())) / 2;
    if (position > travel) return inside + gap;
    if (position < 0) return inside - gap;
    return Math.min(Math.max(inside, -gap), travel + gap);
  });

  useEffect(() => {
    const target = on ? travel : 0;
    if (reducedMotion) {
      spring.jump(target);
      return;
    }
    const move = animate(spring, target, {
      type: "spring",
      stiffness,
      damping: Math.max(damping, 1.4 * Math.sqrt(stiffness)),
    });
    return () => move.stop();
    // Only a change of state moves the thumb, not a change of feel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on]);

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
          "relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-[3px] transition-colors duration-(--duration) ease-(--ease) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:duration-150",
          // A finger gets a taller area to hit.
          "pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:top-1/2 pointer-coarse:after:h-11 pointer-coarse:after:-translate-y-1/2",
          on
            ? "border-primary bg-primary forced-colors:bg-[Highlight]"
            : "border-muted-foreground bg-muted",
          className,
        )}
      >
        <motion.span
          style={{ x, scaleX, scaleY }}
          className={cn(
            "size-5 rounded-full transition-colors duration-(--duration) ease-(--ease) motion-reduce:duration-150",
            on
              ? "bg-primary-foreground forced-colors:bg-[HighlightText]"
              : "bg-muted-foreground forced-colors:bg-[ButtonText]",
          )}
        />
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

function clamp(position: number) {
  return Math.min(Math.max(position, 0), travel);
}
