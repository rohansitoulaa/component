"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import {
  useEffect,
  useImperativeHandle,
  useRef,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

/** Calls `stop` when a fieldset around the button turns it off. The button's
    own `disabled` prop doesn't change then. */
function watchFieldsets(button: Element, stop: () => void) {
  const observer = new MutationObserver(() => {
    if (button.matches(":disabled")) stop();
  });
  let fieldset = button.closest("fieldset");
  while (fieldset) {
    observer.observe(fieldset, {
      attributes: true,
      attributeFilter: ["disabled"],
    });
    fieldset = fieldset.parentElement?.closest("fieldset") ?? null;
  }
  return observer;
}

export interface MagneticButtonProps extends ComponentProps<"button"> {
  /** How far the button follows the pointer. 0 stays put, 1 sticks to it. */
  strength?: number;
  /** How close the pointer must come before the pull starts, in pixels. */
  reach?: number;
  /** How far the label moves against the button, as a share of the pull. */
  labelDrift?: number;
  /** Spring stiffness. Higher values react faster. */
  stiffness?: number;
  /** Styles the visible button, which moves. The clickable area stays still. */
  className?: string;
}

export function MagneticButton({
  strength = 0.35,
  reach = 80,
  labelDrift = 0.3,
  stiffness = 180,
  type = "button",
  disabled,
  className,
  children,
  ref,
  ...props
}: MagneticButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const labelX = useMotionValue(0);
  const labelY = useMotionValue(0);

  useEffect(() => {
    if (reducedMotion || disabled) return;

    let pulled = false;
    let onScreen = true;

    function moveTo(nextX: number, nextY: number) {
      const spring = {
        type: "spring",
        stiffness,
        // Stiffer springs need more, or they bounce.
        damping: 1.4 * Math.sqrt(stiffness * 0.6),
        mass: 0.6,
      } as const;
      animate(x, nextX, spring);
      animate(y, nextY, spring);
      animate(labelX, -nextX * labelDrift, spring);
      animate(labelY, -nextY * labelDrift, spring);
    }

    function release() {
      if (pulled) moveTo(0, 0);
      pulled = false;
    }

    function follow(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !button.current) return;
      if (!onScreen || button.current.matches(":disabled")) return release();
      const box = button.current.getBoundingClientRect();
      const fromX = event.clientX - (box.left + box.width / 2);
      const fromY = event.clientY - (box.top + box.height / 2);
      const gap = Math.hypot(
        Math.max(Math.abs(fromX) - box.width / 2, 0),
        Math.max(Math.abs(fromY) - box.height / 2, 0),
      );
      if (gap > reach) return release();

      const pull = strength * (1 - gap / Math.max(reach, 1));
      pulled = true;
      moveTo(fromX * pull, fromY * pull);
    }

    // Nothing is measured while the button is off screen.
    const view = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
    });
    if (button.current) view.observe(button.current);
    const fieldsets = button.current && watchFieldsets(button.current, release);
    window.addEventListener("pointermove", follow);
    document.documentElement.addEventListener("pointerleave", release);
    return () => {
      view.disconnect();
      fieldsets?.disconnect();
      window.removeEventListener("pointermove", follow);
      document.documentElement.removeEventListener("pointerleave", release);
      release();
    };
  }, [
    reducedMotion,
    disabled,
    strength,
    reach,
    labelDrift,
    stiffness,
    x,
    y,
    labelX,
    labelY,
  ]);

  return (
    <button
      {...props}
      ref={button}
      type={type}
      disabled={disabled}
      className="group inline-flex has-[>.w-full]:w-full cursor-pointer transition-[scale] duration-(--duration) ease-(--ease) outline-none select-none motion-safe:enabled:active:scale-[0.97] motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50"
    >
      <motion.span
        style={{ x, y }}
        className={cn(
          "relative inline-flex h-12 items-center justify-center overflow-hidden rounded-lg bg-primary px-6 text-base font-semibold whitespace-nowrap text-primary-foreground transition-colors duration-(--duration) ease-(--ease) group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ring group-enabled:group-hover:text-background motion-reduce:duration-150",
          className,
        )}
      >
        <span
          aria-hidden
          className="absolute inset-0 origin-left scale-x-0 bg-foreground transition-transform duration-(--duration) ease-(--ease) group-enabled:group-hover:scale-x-100 motion-reduce:scale-x-100 motion-reduce:opacity-0 motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:group-enabled:group-hover:opacity-100"
        />
        <motion.span
          style={{ x: labelX, y: labelY }}
          className="relative inline-flex items-center gap-2"
        >
          {children}
        </motion.span>
      </motion.span>
    </button>
  );
}
