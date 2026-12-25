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

/** How long a press lasts before it repeats, in milliseconds. */
const holdDelay = 400;
/** The time between repeats. It shortens from the first to the second. */
const slowest = 110;
const fastest = 35;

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
  /** What's wrong. A new one shakes the field once. */
  error?: string;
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
  className,
  id,
  ref,
  disabled,
  onChange,
  onBlur,
  onKeyDown,
  "aria-describedby": describedBy,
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
  /** The last change was a step, so the digits roll. */
  const [stepped, setStepped] = useState(false);

  useImperativeHandle(ref, () => input.current as HTMLInputElement);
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
          {props.required && <span aria-hidden> *</span>}
        </label>
      )}
      <div
        ref={box}
        className={cn(
          "flex h-11 w-36 items-center rounded-lg border border-input bg-card p-1 text-card-foreground transition-colors duration-(--duration) ease-(--ease) has-[input:disabled]:opacity-50 has-[input:focus]:border-foreground motion-reduce:transition-none",
          error && "not-has-[input:focus]:border-destructive",
        )}
      >
        <StepButton
          steps={-1}
          atLimit={atLimit(-1, min)}
          disabled={disabled}
          onStep={() => move(-1)}
        />
        <span className="relative h-full min-w-0 grow text-base tabular-nums">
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
              setStepped(!(event.nativeEvent as InputEvent).inputType);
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
              // Bring a typed number back inside the limits.
              const field = event.currentTarget;
              const { rangeOverflow, rangeUnderflow } = field.validity;
              if (rangeOverflow) type(field, toText(max));
              if (rangeUnderflow) type(field, toText(min));
              onBlur?.(event);
            }}
            aria-invalid={error ? true : props["aria-invalid"]}
            aria-describedby={joinIds(
              describedBy,
              (error || hint) && messageId,
            )}
            className={cn(
              "size-full [appearance:textfield] bg-transparent text-center caret-foreground placeholder:text-muted-foreground focus:outline-hidden disabled:cursor-not-allowed [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
              stepped &&
                "text-transparent selection:bg-transparent selection:text-transparent",
            )}
          />
          {/* Stands in for the text after a step, and stays ready while typing. */}
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden",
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
        />
      </div>
      <div id={messageId} aria-live="polite" className="text-sm text-pretty">
        {error ? (
          <p className="mt-1.5 text-destructive transition-[opacity,translate] duration-(--duration) ease-(--ease) motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0">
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
}: {
  steps: 1 | -1;
  atLimit: boolean;
  disabled?: boolean;
  /** Returns whether there is anywhere left to go. */
  onStep: () => boolean;
}) {
  const again = useEffectEvent(onStep);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (!held) return;
    let wait = slowest;
    function repeat() {
      if (!again()) return;
      timer = setTimeout(repeat, wait);
      wait = Math.max(wait * 0.88, fastest);
    }
    let timer = setTimeout(repeat, holdDelay);
    return () => clearTimeout(timer);
  }, [held]);

  const release = () => setHeld(false);

  return (
    <button
      disabled={disabled}
      onPointerDown={(event: PointerEvent) => {
        if (event.button !== 0) return;
        onStep();
        setHeld(true);
      }}
      onPointerUp={release}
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
      className="grid h-full w-9 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-md text-foreground transition-[scale,background-color,color] duration-150 ease-(--ease) select-none [-webkit-touch-callout:none] not-aria-disabled:hover:bg-muted not-aria-disabled:active:scale-90 disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground aria-disabled:opacity-50 motion-reduce:transition-none"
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
  const point = text.includes(".") ? text.indexOf(".") : text.length;
  let turns = 0;
  return [...text].map((char, index) => {
    // Counted from the decimal point, so each wheel keeps its place.
    const place = point - index;
    if (!/\d/.test(char)) return <span key={`${char}${place}`}>{char}</span>;
    turns = turns * 10 + Number(char);
    return <Wheel key={`digit${place}`} turns={turns} rolls={rolls} />;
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
    <span className="relative inline-block h-[1lh] overflow-hidden">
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
