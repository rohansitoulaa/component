"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "size-7",
  md: "size-9",
  lg: "size-11",
};

/** Between the swatch and the popup, and between the popup and the screen. */
const gap = 8;

/** The names a screen reader gives the hues, 30 degrees apart. */
const hueNames = [
  "Red",
  "Orange",
  "Yellow",
  "Lime",
  "Green",
  "Mint",
  "Cyan",
  "Azure",
  "Blue",
  "Violet",
  "Magenta",
  "Rose",
];

const rainbow = [0, 60, 120, 180, 240, 300, 360];
const hueTrack = `linear-gradient(to right, ${rainbow.map((hue) => `hsl(${hue} 100% 50%)`).join(", ")})`;
const softRing = `conic-gradient(${rainbow.map((hue) => `hsl(${hue} 65% 62%)`).join(", ")})`;

/** Hue goes to 360. Saturation and brightness go from 0 to 1. */
type Color = { hue: number; saturation: number; brightness: number };

export interface ColorPickerProps extends Omit<
  ComponentProps<"button">,
  "value" | "defaultValue" | "onChange" | "children" | "type"
> {
  /** What the colour is for. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** The colour as hex, when the parent keeps the state. Null means none is picked. */
  value?: string | null;
  /** The starting colour as hex, when the picker keeps its own. */
  defaultValue?: string | null;
  /** Called with the new colour, such as `#0b616b`, also while dragging. Null after a form reset to nothing. */
  onValueChange?: (value: string | null) => void;
  /** Where the popup starts while nothing is picked. Any CSS colour, theme tokens included. */
  startFrom?: string;
  /** Ready colours to choose from in the popup. */
  swatches?: readonly { name: string; value: string }[];
  /** Shows the hex value next to the swatch. */
  showValue?: boolean;
  /** How big the swatch is. */
  size?: "sm" | "md" | "lg";
  /** Styles the outer element. The rest of the props go to the button. */
  className?: string;
}

export function ColorPicker({
  label,
  value,
  defaultValue = null,
  onValueChange,
  startFrom = "var(--ring)",
  swatches = [],
  showValue = false,
  size = "md",
  className,
  id,
  name,
  form,
  disabled,
  ref,
  "aria-label": ariaLabel,
  "aria-describedby": describedBy,
  ...props
}: ColorPickerProps) {
  const ownId = useId();
  const buttonId = id ?? ownId;
  const popupId = `${ownId}-popup`;
  const valueId = `${ownId}-value`;
  const button = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const [ownValue, setOwnValue] = useState(defaultValue);
  const hex = readHex(value === undefined ? ownValue : value);
  const [initial] = useState(hex);

  // Hex forgets the hue of a grey, and black forgets the saturation too. So the
  // last colour is kept in full for as long as it still means the same hex.
  const [last, setLast] = useState<Color>(() =>
    toColor(hex ?? "#000000", { hue: 0, saturation: 0, brightness: 0 }),
  );
  const color = hex && toHex(last) !== hex ? toColor(hex, last) : last;
  const shown = toHex(color);

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  function change(next: string | null) {
    setOwnValue(next);
    onValueChange?.(next);
  }

  function pick(next: Color) {
    // A fieldset can turn it off while the popup is open.
    if (button.current?.matches(":disabled")) return close();
    setLast(next);
    change(toHex(next));
  }

  function close() {
    if (popup.current?.matches(":popover-open")) popup.current.hidePopover();
  }

  useEffect(() => {
    if (disabled) close();
  }, [disabled]);

  const reset = useEffectEvent(() => {
    if (hex !== initial) change(initial);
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

  // The popup is above everything else, so it follows the swatch by hand, and
  // leaves when the swatch scrolls out of sight.
  useEffect(() => {
    if (!open || !button.current) return;
    const follow = () => place(popup.current, button.current);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) close();
    });
    observer.observe(button.current);
    addEventListener("scroll", follow, { capture: true, passive: true });
    addEventListener("resize", follow);
    return () => {
      observer.disconnect();
      removeEventListener("scroll", follow, { capture: true });
      removeEventListener("resize", follow);
    };
  }, [open]);

  return (
    <div
      className={cn("inline-block max-w-full text-left align-top", className)}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        // Only the popup closes, and not a dialog around it.
        event.preventDefault();
        event.stopPropagation();
        close();
        button.current?.focus();
      }}
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (next && !event.currentTarget.contains(next)) close();
      }}
    >
      {label && (
        <label
          htmlFor={buttonId}
          className="mb-1.5 block w-fit text-sm font-medium"
        >
          {label}
        </label>
      )}
      <div className="flex items-center gap-2">
        <button
          {...props}
          ref={button}
          id={buttonId}
          type="button"
          form={form}
          disabled={disabled}
          popoverTarget={popupId}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={ariaLabel}
          aria-describedby={[describedBy, valueId].filter(Boolean).join(" ")}
          className={cn(
            "relative shrink-0 cursor-pointer touch-manipulation rounded-full select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
            // A finger gets 44 pixels, whatever the size.
            "pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:size-11 pointer-coarse:after:-translate-1/2",
            hex && "ring-1 ring-input",
            sizes[size],
          )}
        >
          {hex ? (
            <span
              aria-hidden
              className="absolute inset-0.5 rounded-full forced-color-adjust-none"
              style={{ backgroundColor: hex }}
            />
          ) : (
            <span
              aria-hidden
              className="absolute inset-1 rounded-full p-[3px] forced-color-adjust-none"
              style={{ backgroundImage: softRing }}
            >
              <span className="flex size-full items-center justify-center rounded-full bg-card text-card-foreground">
                <Icon className="size-3/4" path="M8 3.5v9M3.5 8h9" />
              </span>
            </span>
          )}
        </button>
        <span
          id={valueId}
          className={cn(
            "text-sm text-muted-foreground tabular-nums",
            disabled && "opacity-50",
            !showValue && "sr-only",
          )}
        >
          {hex ?? "Not picked"}
        </span>
      </div>
      {name && hex && (
        <input
          type="hidden"
          name={name}
          form={form}
          value={hex}
          disabled={disabled}
        />
      )}
      <div
        ref={popup}
        id={popupId}
        popover="auto"
        role="dialog"
        // The hue runs left to right in every language, and so do hex digits.
        dir="ltr"
        aria-label={ariaLabel ?? "Colour"}
        tabIndex={-1}
        onBeforeToggle={(event) => {
          if (event.newState !== "open" || !button.current) return;
          if (!hex) {
            const start = resolveColor(startFrom, button.current);
            if (start) setLast(toColor(start, last));
          }
          // It has a size only once it's open, still before it's drawn.
          requestAnimationFrame(() => {
            if (!popup.current?.matches(":popover-open")) return;
            place(popup.current, button.current);
            area.current?.focus({ preventScroll: true });
          });
        }}
        onToggle={(event) => {
          setOpen(event.newState === "open");
          if (event.newState === "open") return;
          const focused = document.activeElement;
          if (focused === document.body || popup.current?.contains(focused)) {
            button.current?.focus({ preventScroll: true });
          }
        }}
        className="pointer-events-none fixed inset-auto m-0 max-h-[calc(100dvh-1rem)] w-64 max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-3 text-popover-foreground opacity-0 shadow-base outline-none transition-[opacity,scale,display,overlay] transition-discrete duration-200 ease-(--ease) open:pointer-events-auto open:opacity-100 open:duration-150 motion-safe:scale-95 motion-safe:open:scale-100 starting:open:opacity-0 motion-safe:starting:open:scale-95"
      >
        <div className="flex flex-col gap-3">
          <Area ref={area} color={color} onPick={pick} />
          <Hue color={color} onPick={pick} />
          <div className="flex items-center gap-1">
            <HexField
              hex={shown}
              onPick={(next) => pick(toColor(next, color))}
            />
            <CopyHex hex={shown} />
            <Eyedropper
              open={open}
              onPick={(next) => pick(toColor(next, color))}
            />
          </div>
          {swatches.length > 0 && (
            <div
              role="group"
              aria-label="Ready colours"
              className="flex flex-wrap gap-1.5 pointer-coarse:gap-0"
            >
              {swatches.map((swatch) => {
                const ready = readHex(swatch.value);
                return (
                  <button
                    key={swatch.name}
                    type="button"
                    aria-label={swatch.name}
                    title={swatch.name}
                    aria-pressed={ready !== null && ready === hex}
                    onClick={() => ready && pick(toColor(ready, color))}
                    className="relative size-7 cursor-pointer touch-manipulation rounded-full ring-foreground ring-inset select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring aria-pressed:ring-2 pointer-coarse:size-11"
                  >
                    <span
                      aria-hidden
                      className="absolute inset-1 rounded-full forced-color-adjust-none pointer-coarse:inset-1.5"
                      style={{ backgroundColor: ready ?? undefined }}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

type PartProps = { color: Color; onPick: (color: Color) => void };

function Area({
  color,
  onPick,
  ref,
}: PartProps & { ref: React.Ref<HTMLDivElement> }) {
  const { saturation, brightness } = color;

  function onKeyDown(event: KeyboardEvent) {
    const step = event.shiftKey ? 0.1 : 0.01;
    const [x, y] =
      {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowDown: [0, -step],
        ArrowUp: [0, step],
      }[event.key] ?? [];
    if (x === undefined || y === undefined) return;
    event.preventDefault();
    onPick({
      ...color,
      saturation: clamp(saturation + x),
      brightness: clamp(brightness + y),
    });
  }

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label="Saturation and brightness"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={toPercent(saturation)}
      aria-valuetext={`Saturation ${toPercent(saturation)}%, brightness ${toPercent(brightness)}%`}
      onKeyDown={onKeyDown}
      {...drag((x, y) =>
        onPick({ ...color, saturation: x, brightness: 1 - y }),
      )}
      className="relative h-40 cursor-crosshair touch-none rounded-lg forced-color-adjust-none select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      style={{
        backgroundColor: toPureHue(color),
        backgroundImage:
          "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
      }}
    >
      <Handle
        style={{
          left: `${saturation * 100}%`,
          top: `${(1 - brightness) * 100}%`,
          backgroundColor: toHex(color),
        }}
      />
    </div>
  );
}

function Hue({ color, onPick }: PartProps) {
  const { hue } = color;

  return (
    <div
      {...drag((x) => onPick({ ...color, hue: Math.round(x * 360) }))}
      className="relative flex h-6 cursor-pointer touch-none items-center rounded-full forced-color-adjust-none select-none [-webkit-tap-highlight-color:transparent] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring pointer-coarse:h-11"
    >
      {/* The real input is for the keyboard and screen readers. */}
      <input
        type="range"
        min={0}
        max={360}
        value={hue}
        aria-label="Hue"
        aria-valuetext={`${hueNames[Math.round(hue / 30) % 12]}, ${Math.round(hue)} degrees`}
        onChange={(event) =>
          onPick({ ...color, hue: event.target.valueAsNumber })
        }
        onKeyDown={(event) => {
          const way = {
            ArrowLeft: -1,
            ArrowDown: -1,
            ArrowRight: 1,
            ArrowUp: 1,
          }[event.key];
          if (!event.shiftKey || !way) return;
          event.preventDefault();
          onPick({ ...color, hue: clamp((hue + way * 10) / 360) * 360 });
        }}
        className="pointer-events-none absolute inset-0 m-0 size-full opacity-0"
      />
      <span
        aria-hidden
        className="h-3 w-full rounded-full"
        style={{ backgroundImage: hueTrack }}
      />
      <Handle
        style={{
          left: `${(hue / 360) * 100}%`,
          top: "50%",
          backgroundColor: toPureHue(color),
        }}
      />
    </div>
  );
}

/** White with a thin dark edge, so it's clear on every colour. */
function Handle({ style }: { style: CSSProperties }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute -mt-2.5 -ml-2.5 size-5 rounded-full border-[3px] border-[#fff] shadow-[0_0_0_1px_rgb(0_0_0/0.45),inset_0_0_0_1px_rgb(0_0_0/0.25)]"
      style={style}
    />
  );
}

function HexField({
  hex,
  onPick,
}: {
  hex: string;
  onPick: (hex: string) => void;
}) {
  /** What is being typed. It may not be a colour yet. */
  const [draft, setDraft] = useState<string>();

  function finish() {
    const typed = readHex(draft);
    if (typed && typed !== hex) onPick(typed);
    setDraft(undefined);
  }

  return (
    <input
      type="text"
      aria-label="Hex"
      autoComplete="off"
      autoCapitalize="off"
      autoCorrect="off"
      spellCheck={false}
      enterKeyHint="done"
      value={draft ?? hex}
      onChange={(event) => {
        const text = event.target.value;
        setDraft(text);
        // Three digits may be half of six, so those wait.
        const typed = readHex(text);
        if (typed && text.trim().length > 4) onPick(typed);
      }}
      onFocus={(event) => event.target.select()}
      onBlur={finish}
      onKeyDown={(event) => {
        // At once, because closing the popup blurs the field.
        if (event.key === "Escape") flushSync(() => setDraft(undefined));
        if (event.key !== "Enter") return;
        // Not the form around it.
        event.preventDefault();
        finish();
      }}
      className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-card px-2.5 text-sm text-card-foreground tabular-nums transition-colors duration-(--duration) ease-(--ease) focus:border-foreground focus:outline-hidden motion-reduce:transition-none pointer-coarse:h-11 pointer-coarse:text-base"
    />
  );
}

const toolClass =
  "flex size-9 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-lg text-muted-foreground transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:bg-accent hover:text-accent-foreground active:bg-accent active:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none pointer-coarse:size-11";

function CopyHex({ hex }: { hex: string }) {
  const [result, setResult] = useState<{ status: "Copied" | "Failed" }>();
  const latest = useRef(0);
  const status = result?.status;

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(undefined), 1500);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    const attempt = ++latest.current;
    let next: "Copied" | "Failed" = "Copied";
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      next = "Failed";
    }
    if (attempt === latest.current) setResult({ status: next });
  }

  return (
    <>
      <button
        type="button"
        aria-label="Copy"
        title="Copy"
        onClick={copy}
        className={toolClass}
      >
        <Icon
          path={
            status === "Copied"
              ? "m3 8.5 3.5 3.5L13 5"
              : status === "Failed"
                ? "m4 4 8 8M12 4l-8 8"
                : "M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2m1-5h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1Z"
          }
        />
      </button>
      <span role="status" className="sr-only">
        {status}
      </span>
    </>
  );
}

/** Not every browser has one, and TypeScript doesn't know it yet. */
type EyeDropperWindow = {
  EyeDropper?: new () => {
    open(options: { signal: AbortSignal }): Promise<{ sRGBHex: string }>;
  };
};

const never = () => () => {};

function Eyedropper({
  open,
  onPick,
}: {
  open: boolean;
  onPick: (hex: string) => void;
}) {
  const available = useSyncExternalStore(
    never,
    () => "EyeDropper" in window,
    () => false,
  );
  const running = useRef<AbortController>(undefined);
  const finish = useEffectEvent(onPick);
  const [result, setResult] = useState<{ hex: string }>();

  // A colour that arrives after the popup closed is dropped.
  useEffect(() => {
    if (open) return () => running.current?.abort();
  }, [open]);
  useEffect(() => {
    if (result) finish(result.hex);
  }, [result]);

  async function start() {
    const { EyeDropper } = window as EyeDropperWindow;
    if (!EyeDropper) return;
    running.current?.abort();
    const { signal } = (running.current = new AbortController());
    try {
      const { sRGBHex } = await new EyeDropper().open({ signal });
      const hex = readHex(sRGBHex);
      if (hex && !signal.aborted) setResult({ hex });
    } catch {
      // It was called off, so the colour stays.
    }
  }

  if (!available) return null;
  return (
    <button
      type="button"
      aria-label="Pick from the screen"
      title="Pick from the screen"
      onClick={start}
      className={toolClass}
    >
      <Icon path="m8.75 4.75 2.5 2.5m-1.6-3.4 1.1-1.1a1.77 1.77 0 0 1 2.5 2.5l-1.1 1.1m-5-1 4.1 4.1M9.6 5.6 3.9 11.3l-.9 1.7 1.7-.9 5.7-5.7" />
    </button>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4", className)}
    >
      <path d={path} />
    </svg>
  );
}

/** Reports where the pointer is, from 0 to 1, from the press until it lifts. */
function drag(onMove: (x: number, y: number) => void) {
  function move(event: PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    onMove(
      clamp((event.clientX - rect.left) / rect.width),
      clamp((event.clientY - rect.top) / rect.height),
    );
  }
  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button !== 0 || !event.isPrimary) return;
      event.preventDefault();
      const element = event.currentTarget;
      element.setPointerCapture(event.pointerId);
      (element.querySelector("input") ?? element).focus({
        preventScroll: true,
      });
      move(event);
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) move(event);
    },
  };
}

/** Under the swatch, or above it when only that side has room. */
function place(popup: HTMLElement | null, button: HTMLElement | null) {
  if (!popup || !button) return;
  const swatch = button.getBoundingClientRect();
  const center = swatch.left + swatch.width / 2;
  const { offsetWidth: width, offsetHeight: height } = popup;
  const screen = document.documentElement;

  const under = swatch.bottom + gap;
  const over = swatch.top - gap - height;
  const above = under + height + gap > screen.clientHeight && over >= gap;
  const left = keepIn(center - width / 2, screen.clientWidth - width);
  const top = keepIn(above ? over : under, screen.clientHeight - height);
  popup.style.left = `${left}px`;
  popup.style.top = `${top}px`;
  popup.style.transformOrigin = `${center - left}px ${above ? "100%" : "0%"}`;
}

function keepIn(spot: number, room: number) {
  return Math.max(Math.min(spot, room - gap), gap);
}

function clamp(number: number) {
  return Math.min(Math.max(number, 0), 1);
}

function toPercent(share: number) {
  return Math.round(share * 100);
}

/** Takes 3 or 6 digits, with or without #. Gives `#rrggbb`, or null. */
function readHex(text: string | null | undefined) {
  const digits = text?.trim().replace(/^#/, "").toLowerCase() ?? "";
  if (/^[\da-f]{6}$/.test(digits)) return `#${digits}`;
  if (/^[\da-f]{3}$/.test(digits)) return `#${digits.replace(/./g, "$&$&")}`;
  return null;
}

function toHex({ hue, saturation, brightness }: Color) {
  const parts = [5, 3, 1].map((offset) => {
    const at = (offset + hue / 60) % 6;
    const drop = saturation * Math.max(0, Math.min(at, 4 - at, 1));
    const part = Math.round(brightness * (1 - drop) * 255);
    return part.toString(16).padStart(2, "0");
  });
  return `#${parts.join("")}`;
}

/** What the hex doesn't say, such as the hue of a grey, comes from `last`. */
function toColor(hex: string, last: Color): Color {
  const [red, green, blue] = [1, 3, 5].map(
    (start) => parseInt(hex.slice(start, start + 2), 16) / 255,
  );
  const high = Math.max(red, green, blue);
  const range = high - Math.min(red, green, blue);
  if (high === 0) return { ...last, brightness: 0 };
  if (range === 0) return { ...last, saturation: 0, brightness: high };
  const sixth =
    high === red
      ? (green - blue) / range + 6
      : high === green
        ? (blue - red) / range + 2
        : (red - green) / range + 4;
  return {
    hue: (sixth % 6) * 60,
    saturation: range / high,
    brightness: high,
  };
}

function toPureHue({ hue }: Color) {
  return `hsl(${hue} 100% 50%)`;
}

/** Turns any CSS colour into hex, with the tokens as they are at `place`. */
function resolveColor(color: string, place: HTMLElement) {
  const probe = place.appendChild(document.createElement("span"));
  probe.style.color = color;
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.fillStyle = resolved;
  context.fillRect(0, 0, 1, 1);
  const parts = [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)];
  return `#${parts.map((part) => part.toString(16).padStart(2, "0")).join("")}`;
}
