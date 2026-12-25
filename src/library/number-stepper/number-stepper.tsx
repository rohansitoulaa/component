"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/** How far a finger moves before it counts as a swipe, in pixels. */
const swipe = 10;
/** How long a press lasts before it repeats, in milliseconds. */
const holdDelay = 400;
/** The time between repeats. It shortens from the first to the second. */
const slowest = 110;
const fastest = 35;

const sizes = {
  sm: {
    box: "h-9 min-w-32",
    button: "w-7",
    text: "text-sm pointer-coarse:text-base",
  },
  md: { box: "h-11 min-w-36", button: "w-9", text: "text-base" },
  lg: { box: "h-13 min-w-44", button: "w-11", text: "text-lg" },
};

export interface NumberStepperProps extends Omit<
  ComponentProps<"input">,
  "type" | "size" | "value" | "defaultValue" | "min" | "max" | "step"
> {
  /** What is being counted. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** The number, when the parent keeps the state. Null means empty. */
  value?: number | null;
  /** The starting number, when the field keeps its own. */
  defaultValue?: number | null;
  /** Called with the new number, or null when the field is empty. */
  onValueChange?: (value: number | null) => void;
  /** The lowest number allowed. */
  min?: number;
  /** The highest number allowed. */
  max?: number;
  /** How much each press adds or takes away. */
  step?: number;
  /** Help shown under the field. An error takes its place. */
  hint?: ReactNode;
  /** How tall the field is. */
  size?: "sm" | "md" | "lg";
  /** What's wrong. A new one shakes the field once. */
  error?: string;
  /** Shows a star after the label when `required` is set. Turn it off where `required` comes and goes. */
  requiredMark?: boolean;
  /** Styles the outer element. The rest of the props go to the input. */
  className?: string;
}

export function NumberStepper({
  label,
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  step = 1,
  hint,
  error,
  size = "md",
  className,
  id,
  ref,
  disabled,
  onChange,
  onBlur,
  onKeyDown,
  "aria-describedby": describedBy,
  requiredMark = true,
  ...props
}: NumberStepperProps) {
  const ownId = useId();
  const inputId = id ?? ownId;
  const messageId = `${ownId}-message`;
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  /** The text as typed, so "1.0" isn't cut to "1" on the way to "1.05". */
  const [typed, setTyped] = useState(toText(defaultValue));
  const text =
    value === undefined || toNumber(typed) === value ? typed : toText(value);
  const number = toNumber(text);
  const [initial] = useState(text);
  /** What to go back to when the text can't be read. */
  const lastGood = useRef(text);
  /** Something was typed since the field was last left. */
  const edited = useRef(false);
  /** The last change was a step, so the digits roll. */
  const [stepped, setStepped] = useState(false);

  useImperativeHandle(ref, () => input.current as HTMLInputElement, []);
  useLayoutEffect(() => watchValue(input.current, setTyped), []);

  const reset = useEffectEvent(() => {
    setStepped(false);
    setTyped(initial);
    if (text !== initial) onValueChange?.(toNumber(initial));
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

  // An error that is there from the start doesn't shake.
  const lastError = useRef(error);
  useEffect(() => {
    if (error && error !== lastError.current) shake(box.current);
    lastError.current = error;
  }, [error]);

  // Emptying the field is often the start of typing something else, so while
  // it has focus only a number counts.
  useEffect(() => {
    if (text !== "" || document.activeElement !== input.current) {
      lastGood.current = text;
    }
  }, [text]);

  /** The allowed number closest to this one. */
  function toAllowed(number: number) {
    const inside = Math.min(
      Math.max(number, min ?? -Infinity),
      max ?? Infinity,
    );
    if (!edited.current) return inside;
    const base = min ?? toNumber(initial) ?? 0;
    const nearest = Math.round((inside - base) / step);
    const highest = Math.floor(toExact(((max ?? Infinity) - base) / step));
    return toExact(base + Math.min(nearest, highest) * step);
  }

  /** Returns whether the number changed, which it doesn't at a limit. */
  function move(steps: number) {
    const field = input.current;
    if (!field || field.matches(":disabled") || field.readOnly) return false;
    const before = field.value;
    if (steps > 0) field.stepUp(steps);
    else field.stepDown(-steps);
    if (field.value === before) return false;
    // As if it was typed, so onChange and the form hear about it.
    field.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }

  const atLimit = (steps: 1 | -1, limit: number | undefined) =>
    limit !== undefined && number !== null && (limit - number) * steps <= 0;

  return (
    <div className={cn("w-fit text-left", className)}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium">
          {label}
          {props.required && requiredMark && <span aria-hidden> *</span>}
        </label>
      )}
      <div
        ref={box}
        className={cn(
          "flex w-fit max-w-full items-center rounded-lg border border-input bg-card p-1 text-card-foreground transition-colors duration-(--duration) ease-(--ease) has-[input:disabled]:opacity-50 has-[input:focus]:border-foreground motion-reduce:duration-150",
          sizes[size].box,
          error && "not-has-[input:focus]:border-destructive",
        )}
      >
        <StepButton
          steps={-1}
          atLimit={atLimit(-1, min)}
          disabled={disabled}
          onStep={() => move(-1)}
          className={sizes[size].button}
        />
        <span
          className={cn(
            "grid h-full min-w-0 grow tabular-nums",
            sizes[size].text,
          )}
        >
          <input
            {...props}
            ref={input}
            id={inputId}
            type="number"
            inputMode={
              props.inputMode ??
              (min === undefined || min < 0
                ? undefined
                : Number.isInteger(step)
                  ? "numeric"
                  : "decimal")
            }
            min={min}
            max={max}
            step={step}
            value={text}
            disabled={disabled}
            onChange={(event) => {
              onChange?.(event);
              // Only typing, pasting and deleting say what kind of input it was.
              const byHand = Boolean(
                (event.nativeEvent as InputEvent).inputType,
              );
              if (byHand) edited.current = true;
              setStepped(!byHand);
              setTyped(event.target.value);
              const next = toNumber(event.target.value);
              if (next !== number) onValueChange?.(next);
            }}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              if (event.defaultPrevented) return;
              const steps = { PageUp: 10, PageDown: -10 }[event.key];
              if (!steps) return;
              event.preventDefault();
              move(steps);
            }}
            onBlur={(event) => {
              const field = event.currentTarget;
              // The browser gives no text for something like "e1".
              if (field.validity.badInput) type(field, lastGood.current);
              const left = toNumber(field.value);
              if (left !== null && toAllowed(left) !== left) {
                type(field, toText(toAllowed(left)));
              }
              edited.current = false;
              lastGood.current = field.value;
              onBlur?.(event);
            }}
            aria-invalid={error ? true : props["aria-invalid"]}
            aria-describedby={joinIds(
              describedBy,
              (error || hint) && messageId,
            )}
            className={cn(
              "col-start-1 row-start-1 h-full w-0 min-w-full [appearance:textfield] bg-transparent text-center caret-foreground placeholder:text-muted-foreground focus:outline-hidden disabled:cursor-not-allowed [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
              stepped &&
                "text-transparent selection:bg-transparent selection:text-transparent",
            )}
          />
          {/* Stands in for the text after a step. Hidden while typing, but its
              width still makes room for a long number. */}
          <span
            aria-hidden
            className={cn(
              "pointer-events-none col-start-1 row-start-1 flex min-w-0 items-center justify-center-safe overflow-hidden px-1 *:shrink-0",
              !stepped && "invisible",
            )}
          >
            <Digits text={text} rolls={stepped} />
          </span>
        </span>
        <StepButton
          steps={1}
          atLimit={atLimit(1, max)}
          disabled={disabled}
          onStep={() => move(1)}
          className={sizes[size].button}
        />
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
    </div>
  );
}

function StepButton({
  steps,
  atLimit,
  disabled,
  onStep,
  className,
}: {
  steps: 1 | -1;
  atLimit: boolean;
  disabled?: boolean;
  /** Returns whether there is anywhere left to go. */
  onStep: () => boolean;
  className: string;
}) {
  const again = useEffectEvent(onStep);
  const [held, setHeld] = useState(false);
  const press = useRef<{
    x: number;
    y: number;
    /** A finger may be scrolling, so its first step waits. */
    waiting: boolean;
  }>(undefined);

  useEffect(() => {
    if (!held) return;
    let wait = slowest;
    function repeat() {
      if (!press.current) return;
      press.current.waiting = false;
      if (!again()) return;
      timer = setTimeout(repeat, wait);
      wait = Math.max(wait * 0.88, fastest);
    }
    let timer = setTimeout(repeat, holdDelay);
    return () => clearTimeout(timer);
  }, [held]);

  function release() {
    press.current = undefined;
    setHeld(false);
  }

  return (
    <button
      disabled={disabled}
      onPointerDown={(event: PointerEvent) => {
        if (event.button !== 0) return;
        const waiting = event.pointerType !== "mouse";
        press.current = { x: event.clientX, y: event.clientY, waiting };
        if (!waiting) onStep();
        setHeld(true);
      }}
      onPointerMove={(event) => {
        if (!press.current || event.pointerType === "mouse") return;
        const { x, y } = press.current;
        // A press that hasn't stepped yet was a scroll, and never steps.
        if (Math.hypot(event.clientX - x, event.clientY - y) > swipe) release();
      }}
      onPointerUp={() => {
        if (press.current?.waiting) onStep();
        release();
      }}
      onPointerLeave={release}
      onPointerCancel={release}
      // A click with no pointer behind it comes from assistive tech.
      onClick={(event) => {
        if (event.detail === 0) onStep();
      }}
      type="button"
      // The arrow keys do this from the field, as in any number input.
      tabIndex={-1}
      aria-label={steps > 0 ? "Increase" : "Decrease"}
      aria-disabled={atLimit}
      // Focus stays where it was, so phones don't open or close the keyboard.
      onMouseDown={(event) => event.preventDefault()}
      onContextMenu={(event) => event.preventDefault()}
      className={cn(
        "relative pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:size-11 pointer-coarse:after:-translate-1/2 grid h-full shrink-0 cursor-pointer touch-manipulation place-items-center rounded-md text-foreground transition-[scale,background-color,color] duration-150 ease-(--ease) select-none [-webkit-touch-callout:none] not-aria-disabled:hover:bg-muted motion-safe:not-aria-disabled:active:scale-90 disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground aria-disabled:opacity-50 motion-reduce:transition-[background-color,color] motion-reduce:duration-150",
        className,
      )}
    >
      <svg aria-hidden viewBox="0 0 16 16" className="size-4">
        <path
          d={steps > 0 ? "M8 3v10M3 8h10" : "M3 8h10"}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}

/**
 * Each digit is a wheel that knows how far it has turned in all: in 128 the
 * wheels are at 1, 12 and 128. So 9 to 10 rolls on, and never back to 0.
 */
function Digits({ text, rolls }: { text: string; rolls: boolean }) {
  const reducedMotion = useReducedMotion();
  const point = text.includes(".") ? text.indexOf(".") : text.length;
  let turns = 0;
  return [...text].map((char, index) => {
    // Counted from the decimal point, so each wheel keeps its place.
    const place = point - index;
    if (!/\d/.test(char)) return <span key={`${char}${place}`}>{char}</span>;
    turns = turns * 10 + Number(char);
    // With reduced motion a digit that changes is a new one, which fades in.
    const key = reducedMotion ? `digit${place} ${char}` : `digit${place}`;
    return <Wheel key={key} turns={turns} rolls={rolls} />;
  });
}

function Wheel({ turns, rolls }: { turns: number; rolls: boolean }) {
  const position = useMotionValue(rolls ? 0 : turns);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!rolls || reducedMotion) {
      position.jump(turns);
      return;
    }
    // A long way round would be a blur, so start at most one turn away.
    const distance = turns - position.get();
    if (Math.abs(distance) > 10) {
      position.jump(turns - Math.sign(distance) * 10);
    }
    const roll = animate(position, turns, {
      duration: 0.2,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => roll.stop();
  }, [turns, rolls, reducedMotion, position]);

  return (
    <span className="relative inline-block h-[1lh] overflow-hidden motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:starting:opacity-0">
      <span className="invisible">0</span>
      {Array.from({ length: 10 }, (_, digit) => (
        <WheelDigit key={digit} digit={digit} position={position} />
      ))}
    </span>
  );
}

function WheelDigit({
  digit,
  position,
}: {
  digit: number;
  position: MotionValue<number>;
}) {
  const y = useTransform(position, (turned) => {
    const ahead = (((digit - turned) % 10) + 10) % 10;
    return `${(ahead > 5 ? ahead - 10 : ahead) * 100}%`;
  });
  return (
    <motion.span style={{ y }} className="absolute inset-0 text-center">
      {digit}
    </motion.span>
  );
}

function toText(number: number | null | undefined) {
  return number == null ? "" : String(number);
}

function toNumber(text: string) {
  return text === "" || Number.isNaN(Number(text)) ? null : Number(text);
}

/** Takes off what computers add to decimals: 0.1 + 0.2 is 0.30000000000000004. */
function toExact(number: number) {
  return Number(number.toPrecision(15));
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
