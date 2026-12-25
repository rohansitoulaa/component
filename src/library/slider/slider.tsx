"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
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

/** The width of a knob, in pixels. Matches size-5. */
const knob = 20;
/** The most the track stretches past an end, in pixels. */
const maxPull = 10;
/** How far a finger moves sideways before it drags, in pixels. */
const dragStart = 4;
/** The space kept between two value labels, in pixels. */
const labelGap = 8;

type SliderValue = number | [low: number, high: number];
/** Keeps `value={40}` from meaning only ever 40. */
type Widen<T extends SliderValue> = T extends number
  ? number
  : [low: number, high: number];

export interface SliderProps<T extends SliderValue = number> extends Omit<
  ComponentProps<"div">,
  "defaultValue" | "onChange" | "children"
> {
  /** What is being set. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** The value, when the parent keeps the state. A pair such as `[20, 60]` gives two knobs. */
  value?: T;
  /** The starting value, when the slider keeps its own. A pair gives two knobs. */
  defaultValue?: T;
  /** Called with the new value while it moves. */
  onValueChange?: (value: Widen<T>) => void;
  /** The value at the start of the track. */
  min?: number;
  /** The value at the end of the track. */
  max?: number;
  /** The distance between two values. */
  step?: number;
  /** Turns a value into the text on its label, such as "$40". */
  format?: (value: number) => string;
  /** Shows the value above its knob. */
  showValue?: boolean;
  /** What screen readers call the two knobs. */
  knobLabels?: [low: string, high: string];
  /** The name in a form. With two knobs both values are sent under it. */
  name?: string;
  /** The id of the form it belongs to, when it's outside that form. */
  form?: string;
  disabled?: boolean;
}

export function Slider<T extends SliderValue = number>({
  label,
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  format = String,
  showValue = true,
  knobLabels = ["Lowest", "Highest"],
  name,
  form,
  disabled,
  className,
  ref,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: SliderProps<T>) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const [ownValue, setOwnValue] = useState<SliderValue>(defaultValue ?? min);
  const current: SliderValue = value ?? ownValue;
  const values = typeof current === "number" ? [current] : current;
  const [initial] = useState(current);
  /** The knob that moved last, which is the one that stretches. */
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);
  /** A finger that is down, but may still be scrolling the page. */
  const touch = useRef<{ index: number; x: number }>(undefined);
  const reducedMotion = useReducedMotion();

  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);

  function change(next: SliderValue) {
    setOwnValue(next);
    onValueChange?.(next as Widen<T>);
  }

  function changeKnob(index: number, next: number) {
    if (values.length === 1) return change(next);
    const [low, high] = values;
    change(
      index === 0 ? [Math.min(next, high), high] : [low, Math.max(next, low)],
    );
  }

  const reset = useEffectEvent(() => {
    if (String(current) !== String(initial)) change(initial);
  });
  useEffect(() => {
    const owner = root.current?.querySelector("input")?.form;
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

  // How far the track is pulled past an end: left is negative.
  const pull = useMotionValue(0);
  const width = useMotionValue(1);
  const scaleX = useTransform(() => 1 + Math.abs(pull.get()) / width.get());
  const scaleY = useTransform(() => 1 - Math.abs(pull.get()) / (maxPull * 3));
  const originX = useTransform(() => (pull.get() < 0 ? 1 : 0));

  function drag(event: PointerEvent, index: number) {
    if (!area.current) return;
    const rect = area.current.getBoundingClientRect();
    const reach = rect.width - knob;
    const x = event.clientX - rect.left - knob / 2;
    const inside = Math.min(Math.max(x, 0), reach);
    const [low, high = low] = values;
    let next = min + (inside / reach) * (max - min);
    if (values.length === 2) {
      next = index === 0 ? Math.min(next, high) : Math.max(next, low);
    }
    const input = getInput(root.current, index);
    if (input) type(input, String(next));

    if (reducedMotion) return;
    width.set(rect.width);
    const past = x - inside;
    // It gives less the further it's pulled.
    pull.set(Math.sign(past) * maxPull * (1 - Math.exp(-Math.abs(past) / 60)));
  }

  function grab(event: PointerEvent<HTMLDivElement>, index: number) {
    touch.current = undefined;
    event.currentTarget.setPointerCapture(event.pointerId);
    getInput(root.current, index)?.focus({ preventScroll: true });
    pull.stop();
    setActive(index);
    setDragging(true);
    drag(event, index);
  }

  function release() {
    touch.current = undefined;
    setDragging(false);
    animate(pull, 0, { type: "spring", visualDuration: 0.2, bounce: 0.5 });
  }

  const share = (number: number) =>
    max === min ? 0 : Math.min(Math.max((number - min) / (max - min), 0), 1);
  const toLeft = (number: number) =>
    `calc(${share(number)} * (100% - ${knob}px))`;

  // Two labels that would overlap move apart, and none leaves the slider.
  const arrange = useEffectEvent(() => {
    const labels = [
      ...(area.current?.querySelectorAll<HTMLElement>("[data-value]") ?? []),
    ];
    if (!area.current || labels.length === 0) return;
    const total = area.current.offsetWidth;
    const widths = labels.map((element) => element.offsetWidth);
    const spots = values.map(
      (number) => share(number) * (total - knob) + knob / 2,
    );
    if (spots.length === 2) {
      const apart = (widths[0] + widths[1]) / 2 + labelGap;
      const overlap = Math.max(apart - (spots[1] - spots[0]), 0);
      spots[0] = Math.max(spots[0] - overlap / 2, widths[0] / 2);
      spots[1] = Math.max(spots[1] + overlap / 2, spots[0] + apart);
      spots[1] = Math.min(spots[1], total - widths[1] / 2);
      spots[0] = Math.min(spots[0], spots[1] - apart);
    }
    labels.forEach((element, index) => {
      const half = widths[index] / 2;
      const spot = Math.max(Math.min(spots[index], total - half), half);
      element.style.setProperty("--x", `${spot}px`);
    });
  });
  const texts = values.map((number) => format(number)).join(" ");
  useLayoutEffect(() => arrange(), [texts, showValue, min, max]);
  useEffect(() => {
    if (!area.current) return;
    const observer = new ResizeObserver(() => arrange());
    observer.observe(area.current);
    return () => observer.disconnect();
  }, []);

  const labelledBy = label ? `${id}-label` : ariaLabelledBy;
  const [first, last = first] = values;
  const start = values.length === 2 ? toLeft(first) : "0px";
  const glide = "duration-150 ease-(--ease) motion-reduce:transition-none";

  return (
    <div
      {...props}
      ref={root}
      role="group"
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
      className={cn(
        "group w-full text-left has-[input:disabled]:opacity-50",
        className,
      )}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        const inside = area.current?.contains(event.target as Node);
        if (event.defaultPrevented || event.button !== 0) return;
        if (getInput(root.current, 0)?.matches(":disabled")) return;
        if (!inside || !area.current) return;

        // Take the nearest knob. When they share a spot, go by the side.
        const rect = area.current.getBoundingClientRect();
        const at =
          min +
          ((event.clientX - rect.left - knob / 2) / (rect.width - knob)) *
            (max - min);
        const nearHigh =
          Math.abs(at - last) < Math.abs(at - first) ||
          (first === last && at > last);
        const index = values.length === 2 && nearHigh ? 1 : 0;

        if (event.pointerType === "touch") {
          touch.current = { index, x: event.clientX };
          return;
        }
        event.preventDefault();
        grab(event, index);
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (dragging) return drag(event, active);
        const { index, x } = touch.current ?? {};
        if (index === undefined || x === undefined) return;
        if (Math.abs(event.clientX - x) >= dragStart) grab(event, index);
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        // A tap: it never moved, so the page didn't scroll either.
        if (touch.current) grab(event, touch.current.index);
        release();
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        release();
      }}
    >
      {label && (
        <div id={`${id}-label`} className="text-sm font-medium">
          {label}
        </div>
      )}
      <div
        ref={area}
        className={cn(
          "relative h-11 cursor-pointer touch-pan-y select-none group-has-[input:disabled]:cursor-not-allowed",
          showValue && "mt-7",
        )}
      >
        <motion.div
          aria-hidden
          style={{ scaleX, scaleY, originX }}
          className="absolute inset-x-0 top-1/2 -mt-1 h-2 overflow-hidden rounded-full bg-secondary forced-colors:border"
        >
          <div
            className={cn(
              "absolute inset-y-0 rounded-full bg-primary forced-colors:bg-[Highlight]",
              !dragging && cn("transition-[left,width]", glide),
            )}
            style={{
              left: start,
              width: `calc(${toLeft(last)} - ${start} + ${knob}px)`,
            }}
          />
        </motion.div>
        {values.map((number, index) => (
          <motion.div
            key={index}
            className={cn(
              "absolute top-1/2 -mt-2.5 size-5",
              !(dragging && index === active) && cn("transition-[left]", glide),
              index === active && "z-10",
            )}
            style={{
              left: toLeft(number),
              x: index === active ? pull : 0,
            }}
          >
            {/* The real input sits on its knob, for the keyboard, forms and
                screen readers. The slider handles the pointer. */}
            <input
              type="range"
              name={name}
              form={form}
              min={min}
              max={max}
              step={step}
              value={number}
              disabled={disabled}
              onChange={(event) => {
                setActive(index);
                changeKnob(index, event.target.valueAsNumber);
              }}
              aria-label={values.length === 2 ? knobLabels[index] : ariaLabel}
              aria-labelledby={values.length === 1 ? labelledBy : undefined}
              aria-valuetext={format(number)}
              className="peer pointer-events-none absolute inset-0 m-0 size-full opacity-0"
            />
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-0 rounded-full border-2 border-primary bg-card transition-[scale] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-0 peer-focus-visible:outline-foreground forced-colors:border-[Highlight]",
                glide,
                dragging && index === active && "scale-115",
              )}
            />
          </motion.div>
        ))}
        {showValue &&
          values.map((number, index) => (
            <motion.span
              key={index}
              data-value
              aria-hidden
              className={cn(
                "pointer-events-none absolute -top-5 text-sm font-medium whitespace-nowrap tabular-nums transition-[left]",
                glide,
              )}
              style={{
                left: `var(--x, calc(${toLeft(number)} + ${knob / 2}px))`,
                x: index === active ? pull : 0,
                translate: "-50% 0",
              }}
            >
              {format(number)}
            </motion.span>
          ))}
      </div>
    </div>
  );
}

function getInput(root: HTMLElement | null, index: number) {
  return root?.querySelectorAll("input")[index];
}

/** Changes the value as dragging would. The browser rounds it to a step. */
function type(input: HTMLInputElement, text: string) {
  Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set?.call(input, text);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}
