"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "size-8 [&_svg]:size-5",
  md: "size-10 [&_svg]:size-6",
  lg: "size-12 [&_svg]:size-7",
};

/** Pixels kept between the panel and the edge of the window. */
const edge = 8;

export interface VolumeButtonProps extends Omit<
  ComponentProps<"button">,
  "value" | "defaultValue" | "children"
> {
  /** Width and height of the button. */
  size?: "sm" | "md" | "lg";
  /** Length of the slider in pixels. */
  length?: number;
  /** How much one arrow key press changes. */
  step?: number;
  /** The volume from 0 to 100, when the parent keeps it. */
  value?: number;
  /** The starting volume, when the button keeps its own. */
  defaultValue?: number;
  /** Called with the new volume while the slider moves. */
  onValueChange?: (value: number) => void;
  /** Muted or not, when the parent keeps it. */
  muted?: boolean;
  /** Whether it starts muted, when the button keeps its own. */
  defaultMuted?: boolean;
  /** Called when the sound is turned off or back on. */
  onMutedChange?: (muted: boolean) => void;
  /** The button's name while there is sound. */
  muteLabel?: string;
  /** The button's name while muted. */
  unmuteLabel?: string;
  /** The slider's name. */
  sliderLabel?: string;
  /** What the slider says at zero. */
  mutedText?: string;
}

export function VolumeButton({
  size = "md",
  length = 104,
  step = 5,
  value,
  defaultValue = 60,
  onValueChange,
  muted,
  defaultMuted = false,
  onMutedChange,
  muteLabel = "Mute",
  unmuteLabel = "Unmute",
  sliderLabel = "Volume",
  mutedText = "Muted",
  disabled,
  className,
  onClick,
  ref,
  ...props
}: VolumeButtonProps) {
  const [ownValue, setOwnValue] = useState(defaultValue);
  const [ownMuted, setOwnMuted] = useState(defaultMuted);
  const [open, setOpen] = useState(false);
  const group = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLSpanElement>(null);
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pressedBy = useRef("");

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  const volume = Math.min(100, Math.max(0, value ?? ownValue));
  const silent = (muted ?? ownMuted) || volume === 0;
  const heard = silent ? 0 : volume;
  // Where the sound comes back to from zero: the level before the slider was
  // moved, not one it passed on the way down.
  const lastHeard = useRef(volume || 50);
  const moving = useRef(false);
  const settling = useRef<ReturnType<typeof setTimeout>>(undefined);
  const slider = useRef<HTMLInputElement>(null);
  const toSlider = useRef(false);
  const shown = open && !disabled;

  function setVolume(next: number) {
    setOwnValue(next);
    onValueChange?.(next);
  }

  function slide(next: number) {
    setVolume(next);
    if (next > 0 && (muted ?? ownMuted)) setMuted(false);
  }

  function setMuted(next: boolean) {
    setOwnMuted(next);
    onMutedChange?.(next);
  }

  function toggleMute() {
    if (silent && volume === 0) setVolume(lastHeard.current);
    if ((muted ?? ownMuted) !== !silent) setMuted(!silent);
  }

  function show() {
    // Off by its own prop, or by a fieldset around it.
    if (button.current?.matches(":disabled")) return;
    clearTimeout(closing.current);
    setOpen(true);
  }

  // Waits a moment, so the pointer can cross to the slider. A drag that
  // leaves the panel and a keyboard inside it both keep it open.
  function hideSoon() {
    clearTimeout(closing.current);
    closing.current = setTimeout(() => {
      if (panel.current?.matches(":active")) hideSoon();
      else if (!group.current?.querySelector(":focus-visible")) setOpen(false);
    }, 180);
  }

  useEffect(() => {
    if (volume > 0 && !moving.current) lastHeard.current = volume;
  }, [volume]);

  function startMoving() {
    clearTimeout(settling.current);
    moving.current = true;
  }

  function stopMoving() {
    clearTimeout(settling.current);
    if (!moving.current) return;
    moving.current = false;
    const level = slider.current?.valueAsNumber ?? 0;
    if (level > 0) lastHeard.current = level;
  }

  useEffect(
    () => () => {
      clearTimeout(closing.current);
      clearTimeout(settling.current);
    },
    [],
  );

  // The panel sits in the browser's top layer, so nothing can cut it off.
  useEffect(() => {
    const element = panel.current;
    const anchor = button.current;
    if (!shown || !element || !anchor) return;

    function place() {
      if (!element || !anchor) return;
      const at = anchor.getBoundingClientRect();
      const { offsetWidth: width, offsetHeight: height } = element;
      const above = at.top - height >= edge;
      const left = at.left + (at.width - width) / 2;
      element.dataset.side = above ? "top" : "bottom";
      element.style.top = `${above ? at.top - height : at.bottom}px`;
      element.style.left = `${Math.max(edge, Math.min(left, innerWidth - width - edge))}px`;
    }
    function onPointerDown(event: PointerEvent) {
      if (!group.current?.contains(event.target as Node)) setOpen(false);
    }
    // Before anything else hears it, so a dialog around the button stays open.
    // The focus can be anywhere, because hovering opens the panel too.
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      // Focus first: the slider is about to disappear.
      if (element?.contains(document.activeElement)) anchor?.focus();
      clearTimeout(closing.current);
      setOpen(false);
    }

    // Known before it shows, so it comes in from the button on either side.
    const tall =
      parseFloat((element.firstElementChild as HTMLElement).style.height) + 16;
    const above = anchor.getBoundingClientRect().top - tall >= edge;
    element.dataset.side = above ? "top" : "bottom";
    element.showPopover();
    place();
    if (toSlider.current) slider.current?.focus();
    toSlider.current = false;
    const controller = new AbortController();
    const { signal } = controller;
    document.addEventListener("pointerdown", onPointerDown, { signal });
    window.addEventListener("keydown", onKeyDown, { signal, capture: true });
    window.addEventListener("resize", place, { signal });
    window.addEventListener("scroll", place, { signal, capture: true });
    return () => {
      controller.abort();
      element.hidePopover();
    };
  }, [shown]);

  return (
    <span
      ref={group}
      className="relative inline-flex"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") show();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") hideSoon();
      }}
      onFocus={(event) => {
        if (event.target.matches(":focus-visible")) show();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) hideSoon();
      }}
    >
      <button
        title={silent ? unmuteLabel : muteLabel}
        {...props}
        ref={button}
        type="button"
        disabled={disabled}
        aria-label={silent ? unmuteLabel : muteLabel}
        onPointerDown={(event) => {
          pressedBy.current = event.pointerType;
          props.onPointerDown?.(event);
        }}
        onKeyDown={(event) => {
          props.onKeyDown?.(event);
          if (event.defaultPrevented) return;
          if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
          event.preventDefault();
          if (shown) slider.current?.focus();
          else toSlider.current = true;
          show();
        }}
        onClick={(event) => {
          // A finger can't hover, so its first tap brings the slider.
          const touch = pressedBy.current === "touch";
          pressedBy.current = "";
          if (touch && !shown) show();
          else toggleMute();
          onClick?.(event);
        }}
        className={cn(
          "inline-grid cursor-pointer place-items-center rounded-lg text-foreground transition-[background-color,color,scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring enabled:hover:bg-accent enabled:hover:text-accent-foreground motion-safe:enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-[background-color,color] motion-reduce:duration-150",
          sizes[size],
          className,
        )}
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="*:transition-[opacity,scale,stroke-dashoffset] *:duration-(--duration) *:ease-(--ease) motion-reduce:*:transition-opacity motion-reduce:*:duration-150"
        >
          <path d="M3.5 9.5v5h3.5l4.5 4v-13L7 9.5H3.5Z" fill="currentColor" />
          {/* One wave up to half volume, two above it, a cross at none. */}
          <path
            d="M15 9a4.2 4.2 0 0 1 0 6"
            className={cn(
              "origin-[11px_12px]",
              heard === 0 && "scale-50 opacity-0",
            )}
          />
          <path
            d="M17.8 6.2a8.2 8.2 0 0 1 0 11.6"
            className={cn(
              "origin-[11px_12px]",
              heard <= 50 && "scale-75 opacity-0",
            )}
          />
          <path
            d="m15.5 9.5 5 5m0-5-5 5"
            pathLength={2}
            strokeDasharray="2 3"
            strokeDashoffset={heard === 0 ? 0 : 2.5}
            className={cn(heard > 0 && "opacity-0")}
          />
        </svg>
      </button>
      <span
        ref={panel}
        popover="manual"
        className="group/panel inset-auto m-0 overflow-visible bg-transparent p-0 py-2 opacity-0 transition-[opacity,translate,display,overlay] transition-discrete duration-(--duration) ease-(--ease) not-open:data-[side=bottom]:-translate-y-1 not-open:data-[side=top]:translate-y-1 open:opacity-100 motion-reduce:transition-[opacity,display,overlay] motion-reduce:duration-150 starting:open:opacity-0 starting:data-[side=bottom]:-translate-y-1 starting:data-[side=top]:translate-y-1"
      >
        <span
          style={{ height: length + 24 }}
          className="relative flex w-11 justify-center rounded-xl border border-border bg-popover py-3 shadow-base"
        >
          <input
            ref={slider}
            type="range"
            min={0}
            max={100}
            step={1}
            value={heard}
            disabled={disabled}
            aria-label={sliderLabel}
            aria-valuetext={heard === 0 ? mutedText : `${heard}%`}
            onChange={(event) => slide(event.target.valueAsNumber)}
            onPointerDown={() => {
              startMoving();
              const end = new AbortController();
              for (const type of ["pointerup", "pointercancel"]) {
                window.addEventListener(
                  type,
                  () => {
                    end.abort();
                    stopMoving();
                  },
                  { signal: end.signal },
                );
              }
            }}
            // Key presses close together are one change.
            onKeyDown={(event) => {
              startMoving();
              // A drag moves by one. The arrow keys take bigger steps.
              const up = ["ArrowUp", "ArrowRight"].includes(event.key);
              if (!up && !["ArrowDown", "ArrowLeft"].includes(event.key))
                return;
              event.preventDefault();
              slide(Math.min(100, Math.max(0, heard + (up ? step : -step))));
            }}
            onKeyUp={() => {
              clearTimeout(settling.current);
              settling.current = setTimeout(stopMoving, 1000);
            }}
            onBlur={stopMoving}
            className="peer absolute inset-x-0 inset-y-3 m-0 h-[calc(100%-1.5rem)] w-full cursor-pointer touch-none appearance-none opacity-0 [direction:rtl] [writing-mode:vertical-lr] [&::-moz-range-thumb]:size-4 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none"
          />
          <span
            aria-hidden
            className="pointer-events-none relative h-full w-1.5 rounded-full bg-muted-foreground/40 outline-offset-6 outline-ring peer-focus-visible:outline-2"
          >
            <span
              className="absolute inset-x-0 bottom-0 rounded-full bg-primary"
              style={{ height: `calc(8px + (100% - 16px) * ${heard / 100})` }}
            />
            <span
              className="absolute left-1/2 size-4 -translate-x-1/2 rounded-full bg-primary"
              style={{ bottom: `calc((100% - 16px) * ${heard / 100})` }}
            />
          </span>
        </span>
      </span>
    </span>
  );
}
