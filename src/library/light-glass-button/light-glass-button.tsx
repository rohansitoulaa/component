"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";

/* Registering the light's place and strength lets CSS glide between the values
   the pointer sets, so no script runs while nothing moves. The glint is the
   light's colour pushed toward the text colour: bright on a dark page, deep on
   a light one. */
const styles = `
@property --glass-x {
  syntax: "<percentage>";
  inherits: true;
  initial-value: 22%;
}
@property --glass-y {
  syntax: "<percentage>";
  inherits: true;
  initial-value: 0%;
}
@property --glass-near {
  syntax: "<number>";
  inherits: true;
  initial-value: 0;
}
.light-glass-rim {
  --glint: color-mix(in oklab, var(--glass-tint) 62%, var(--foreground));
  background:
    radial-gradient(4.5rem 3rem at var(--glass-x,22%) var(--glass-y,0%), var(--glint), transparent),
    radial-gradient(3rem 2rem at calc(100% - var(--glass-x,22%)) calc(100% - var(--glass-y,0%)), color-mix(in oklab, var(--glint) 55%, transparent), transparent),
    color-mix(in oklab, var(--foreground) 20%, transparent);
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}`;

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

export interface LightGlassButtonProps extends ComponentProps<"button"> {
  /** Corner radius in pixels. Leave out for fully round ends. */
  radius?: number;
  /** The colour of the light. Any CSS colour. */
  color?: string;
  /** How close the pointer must come before the edge glint turns to it, in pixels. */
  reach?: number;
  /** Blur of whatever lies behind the button, in pixels. */
  blur?: number;
  /** How solid the glass is, as a percentage. Higher values keep the label readable on busy pictures. */
  frost?: number;
}

export function LightGlassButton({
  radius,
  color = "var(--primary)",
  reach = 120,
  blur = 12,
  frost = 70,
  type = "button",
  disabled,
  className,
  style,
  children,
  ref,
  ...props
}: LightGlassButtonProps) {
  const button = useRef<HTMLButtonElement>(null);

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  useEffect(() => {
    const element = button.current;
    if (!element || disabled) return;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let lit = false;

    function dim() {
      if (!element || !lit) return;
      lit = false;
      for (const name of ["x", "y", "near"]) {
        element.style.removeProperty(`--glass-${name}`);
      }
    }
    function follow(event: PointerEvent) {
      if (!element || reducedMotion.matches || element.matches(":disabled")) {
        return dim();
      }
      const box = element.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      const gap = Math.hypot(
        Math.max(-x, x - box.width, 0),
        Math.max(-y, y - box.height, 0),
      );
      if (gap > reach) return dim();
      lit = true;
      const place = (at: number, size: number) =>
        `${(Math.min(Math.max(at / size, 0), 1) * 100).toFixed(1)}%`;
      const near = 1 - gap / Math.max(reach, 1);
      element.style.setProperty("--glass-x", place(x, box.width));
      element.style.setProperty("--glass-y", place(y, box.height));
      element.style.setProperty("--glass-near", near.toFixed(2));
    }
    // A finger leaves no pointer behind, so the light goes when it lifts.
    function lift(event: PointerEvent) {
      if (event.pointerType === "touch") dim();
    }

    // It only listens while the button is on screen.
    let stop: AbortController | null = null;
    const view = new IntersectionObserver((entries) => {
      const visible = entries[entries.length - 1].isIntersecting;
      if (visible && !stop) {
        stop = new AbortController();
        const options = { passive: true, signal: stop.signal };
        window.addEventListener("pointermove", follow, options);
        window.addEventListener("pointerdown", follow, options);
        window.addEventListener("pointerup", lift, options);
        window.addEventListener("pointercancel", lift, options);
        window.addEventListener("blur", dim, options);
        document.documentElement.addEventListener("pointerleave", dim, options);
      } else if (!visible && stop) {
        stop.abort();
        stop = null;
        dim();
      }
    });
    view.observe(element);
    const fieldsets = watchFieldsets(element, dim);
    return () => {
      view.disconnect();
      fieldsets.disconnect();
      stop?.abort();
      dim();
    };
  }, [reach, disabled]);

  return (
    <>
      <style href="light-glass-button" precedence="component">
        {styles}
      </style>
      <button
        {...props}
        ref={button}
        type={type}
        disabled={disabled}
        style={
          {
            "--glass-tint": color,
            "--glass-blur": `${blur}px`,
            "--glass-frost": `${frost}%`,
            borderRadius: radius,
            ...style,
          } as CSSProperties
        }
        className={cn(
          "group relative isolate inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-[color-mix(in_oklab,var(--card)_var(--glass-frost),transparent)] px-7 text-base font-semibold whitespace-nowrap text-card-foreground shadow-base transition-[scale,--glass-x,--glass-y,--glass-near] [transition-duration:150ms,300ms,300ms,300ms] ease-out select-none [backdrop-filter:blur(var(--glass-blur))_saturate(1.4)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
          className,
        )}
      >
        {/* The light inside the glass, under the label. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-[radial-gradient(5rem_4rem_at_var(--glass-x,22%)_var(--glass-y,0%),color-mix(in_oklab,var(--glass-tint)_32%,transparent),transparent)] opacity-[calc(0.25+0.75*var(--glass-near,0))] group-focus-visible:opacity-100 motion-reduce:group-enabled:group-hover:opacity-100"
        />
        <span
          aria-hidden
          className="light-glass-rim pointer-events-none absolute inset-0 -z-10 rounded-[inherit] p-[1.5px] opacity-[calc(0.6+0.4*var(--glass-near,0))] group-focus-visible:opacity-100 motion-reduce:group-enabled:group-hover:opacity-100"
        />
        {children}
      </button>
    </>
  );
}
