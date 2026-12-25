"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";

const styles = `
@keyframes starfield-travel {
  to { translate: var(--to); }
}`;

/** How strong a light is, from its tail to its head. `from` is a share of the
    half lap that each light has to itself. */
const tail = [
  { from: 0.3, strength: 30 },
  { from: 0.25, strength: 51 },
  { from: 0.2, strength: 66 },
  { from: 0.16, strength: 76 },
  { from: 0.12, strength: 83 },
  { from: 0.08, strength: 88 },
  { from: 0.04, strength: 92 },
];
const light = [
  `transparent ${(1 - tail[0].from) * 100}%`,
  ...tail.map(
    ({ from, strength }, index) =>
      `color-mix(in srgb, var(--star) ${strength}%, transparent) ${(1 - from) * 100}% ${(1 - (tail[index + 1]?.from ?? 0)) * 100}%`,
  ),
].join(", ");

/** How long the stars stay after a tap, in seconds. */
const tapTime = 1;
/** Seconds the stars take to come and go. */
const fadeTime = 0.35;

type Star = {
  x: number;
  y: number;
  size: number;
  cross: boolean;
  /** How fast it twinkles, and where in the twinkle it starts. */
  rate: number;
  start: number;
  strength: number;
  color: 0 | 1;
};

/**
 * Calls `step` on every frame until it returns false. It waits while the
 * element is off screen or the tab is hidden.
 */
function createLoop(element: Element, step: (seconds: number) => boolean) {
  let frame = 0;
  let last = 0;
  let active = false;
  let onScreen = true;

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    active = step(seconds);
    frame = active ? requestAnimationFrame(tick) : 0;
  }
  function update() {
    const run = active && onScreen && !document.hidden;
    if (run && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }
  const observer = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    update();
  });
  observer.observe(element);
  document.addEventListener("visibilitychange", update);

  return {
    start() {
      active = true;
      update();
    },
    destroy() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    },
  };
}

/** Only the ring shows, cut out in CSS. It has the button's own corners from the
    first paint, whatever sets them. */
const ring =
  "pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit] bg-border p-[1.5px] [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]";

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

/** Once around the button. */
const lap = "(200cqw + 200cqh)";
/** Half of the shorter side, where the light turns the corner. */
const turn = "50cqmin";

/** The light runs along four strips, one per side, each cut off at the corners.
    A strip repeats one lap of light and slides by exactly one lap, so the light
    keeps its length and speed on every side. Sliding needs no repainting. */
const sides: {
  clip: string;
  strip: CSSProperties;
  direction: string;
  start: string;
  to: string;
}[] = [
  {
    clip: `polygon(0 0, 100% 0, calc(100% - ${turn}) ${turn}, ${turn} ${turn})`,
    strip: { left: `calc(-1 * ${lap})`, right: 0, top: 0, height: turn },
    direction: "to right",
    start: "0 0",
    to: `calc(${lap}) 0`,
  },
  {
    clip: `polygon(100% 0, 100% 100%, calc(100% - ${turn}) calc(100% - ${turn}), calc(100% - ${turn}) ${turn})`,
    strip: { top: `calc(-1 * ${lap})`, bottom: 0, right: 0, width: turn },
    direction: "to bottom",
    start: "0 -100cqw",
    to: `0 calc(${lap})`,
  },
  {
    clip: `polygon(100% 100%, 0 100%, ${turn} calc(100% - ${turn}), calc(100% - ${turn}) calc(100% - ${turn}))`,
    strip: { right: `calc(-1 * ${lap})`, left: 0, bottom: 0, height: turn },
    direction: "to left",
    start: "-100cqh 0",
    to: `calc(-1 * ${lap}) 0`,
  },
  {
    clip: `polygon(0 100%, 0 0, ${turn} ${turn}, ${turn} calc(100% - ${turn}))`,
    strip: { bottom: `calc(-1 * ${lap})`, top: 0, left: 0, width: turn },
    direction: "to top",
    start: "0 0",
    to: `0 calc(-1 * ${lap})`,
  },
];

/** `light` is the colours of half a lap, which holds one of the two lights, in the direction of travel. */
function Track({ light, className }: { light: string; className: string }) {
  return (
    <span className="absolute inset-0 [container-type:size]">
      {sides.map((side) => (
        <span
          key={side.direction}
          className="absolute inset-0"
          style={{ clipPath: side.clip }}
        >
          <span
            className={cn("absolute", className)}
            style={
              {
                ...side.strip,
                "--to": side.to,
                backgroundImage: `linear-gradient(${side.direction}, ${light})`,
                backgroundPosition: side.start,
                backgroundSize:
                  side.strip.height === turn
                    ? `calc(${lap} / 2) 100%`
                    : `100% calc(${lap} / 2)`,
              } as CSSProperties
            }
          />
        </span>
      ))}
    </span>
  );
}

export interface StarfieldButtonProps extends ComponentProps<"button"> {
  /** The colour of the lights and most of the stars. */
  color?: string;
  /** How many stars there are per 100 pixels of width. */
  density?: number;
  /** How fast the stars twinkle. 1 is normal. */
  twinkle?: number;
  /** Seconds the lights need to travel around the frame. */
  speed?: number;
}

export function StarfieldButton({
  color = "var(--primary)",
  density = 34,
  twinkle = 1,
  speed = 8,
  type = "button",
  disabled,
  className,
  style,
  children,
  ref,
  ...props
}: StarfieldButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const sky = useRef<HTMLCanvasElement>(null);

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  // The light rests while the button is off screen.
  useEffect(() => {
    if (!button.current) return;
    const element = button.current;
    const view = new IntersectionObserver((entries) =>
      element.toggleAttribute(
        "data-away",
        !entries[entries.length - 1].isIntersecting,
      ),
    );
    view.observe(element);
    return () => view.disconnect();
  }, []);

  useEffect(() => {
    const element = button.current;
    const words = label.current;
    const canvas = sky.current;
    const pen = canvas?.getContext("2d");
    if (!element || !words || !canvas || !pen || disabled) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let stars: Star[] = [];
    let colors: string[] = [];
    let width = 0;
    let height = 0;
    let time = 0;
    /** How far the stars have come up, from 0 to 1. */
    let shown = 0;
    let hovered = false;
    let focused = false;
    /** Seconds left of the stars of a tap. */
    let left = 0;

    function draw() {
      if (!pen) return;
      pen.clearRect(0, 0, width, height);
      for (const star of stars) {
        const wave = Math.sin(time * star.rate * 2 + star.start) * 0.5 + 0.5;
        // Four steps of brightness, the way old screens did it.
        const light = Math.round(wave * wave * 4) / 4;
        if (light === 0) continue;
        pen.globalAlpha = light * star.strength * shown;
        pen.fillStyle = colors[star.color];
        const { x, y, size } = star;
        if (star.cross) {
          pen.fillRect(x - 1, y, 3, 1);
          pen.fillRect(x, y - 1, 1, 3);
        } else {
          pen.fillRect(x, y, size, size);
        }
      }
    }

    function scatter() {
      if (!canvas || !words) return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      // Twice the pixels is sharp enough for squares, on any screen.
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      pen?.setTransform(scale, 0, 0, scale, 0, 0);

      const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = words;
      const count = Math.round((width / 100) * density);
      stars = Array.from({ length: count }, () => {
        const x = Math.round(3 + Math.random() * (width - 8));
        const y = Math.round(3 + Math.random() * (height - 8));
        const behind =
          x > offsetLeft - 3 &&
          x < offsetLeft + offsetWidth + 3 &&
          y > offsetTop &&
          y < offsetTop + offsetHeight;
        const cross = !behind && Math.random() < 0.12;
        return {
          x,
          y,
          size: cross || Math.random() < 0.6 ? 1 : 2,
          cross,
          rate: 0.5 + Math.random() ** 2 * 3.5,
          start: Math.random() * Math.PI * 2,
          // Faint behind the label, so the label stays easy to read.
          strength: behind ? 0.25 : 1,
          color: Math.random() < 0.6 ? 0 : 1,
        };
      });
      draw();
    }

    function step(seconds: number) {
      time += seconds * twinkle;
      left = Math.max(left - seconds, 0);
      const on = hovered || focused || left > 0;
      const by = seconds / fadeTime;
      shown = Math.min(Math.max(shown + (on ? by : -by), 0), 1);
      draw();
      return on || shown > 0;
    }

    const loop = createLoop(element, step);

    function light() {
      if (!canvas) return;
      // Read each time, because the theme can change in between.
      const look = getComputedStyle(canvas);
      colors = [look.color, look.fill];
      if (reducedMotion.matches) {
        // One still sky, which the classes show and hide.
        shown = 1;
        draw();
      } else {
        loop.start();
      }
    }
    function enter(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      if (element?.matches(":disabled")) return;
      hovered = true;
      light();
    }
    function leave() {
      hovered = false;
    }
    function tap(event: PointerEvent) {
      if (event.pointerType !== "touch") return;
      if (element?.matches(":disabled")) return;
      left = tapTime;
      light();
    }
    function focus() {
      if (!element?.matches(":focus-visible")) return;
      focused = true;
      light();
    }
    function blur() {
      focused = false;
    }

    const resize = new ResizeObserver(scatter);
    resize.observe(element);
    // A new label moves the faint area, even when the button keeps its size.
    resize.observe(words);
    const fieldsets = watchFieldsets(element, () => {
      hovered = focused = false;
      left = 0;
    });
    element.addEventListener("pointerenter", enter);
    element.addEventListener("pointerleave", leave);
    element.addEventListener("pointerdown", tap);
    element.addEventListener("focus", focus);
    element.addEventListener("blur", blur);
    return () => {
      loop.destroy();
      resize.disconnect();
      fieldsets.disconnect();
      element.removeEventListener("pointerenter", enter);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("pointerdown", tap);
      element.removeEventListener("focus", focus);
      element.removeEventListener("blur", blur);
      pen.clearRect(0, 0, width, height);
    };
  }, [density, twinkle, disabled]);

  return (
    <>
      <style href="starfield-button" precedence="component">
        {styles}
      </style>
      <button
        {...props}
        ref={button}
        type={type}
        disabled={disabled}
        style={
          { "--star": color, "--lap": `${speed}s`, ...style } as CSSProperties
        }
        className={cn(
          "group relative isolate inline-flex h-12 cursor-pointer items-center justify-center rounded-lg bg-card px-9 text-base font-semibold whitespace-nowrap text-card-foreground transition-[scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
          className,
        )}
      >
        {/* The stars take their two colours from its text and fill. */}
        <canvas
          ref={sky}
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 size-full rounded-[inherit] fill-card-foreground text-(--star) motion-reduce:opacity-0 motion-reduce:group-focus-visible:opacity-100 motion-reduce:group-enabled:group-hover:opacity-100"
        />
        <span aria-hidden className={ring}>
          <Track
            light={light}
            className="animate-[starfield-travel_var(--lap)_linear_infinite] group-disabled:[animation-play-state:paused] group-data-away:[animation-play-state:paused] motion-reduce:animate-none pointer-coarse:animate-none"
          />
        </span>
        <span ref={label} className="inline-flex items-center gap-2">
          {children}
        </span>
      </button>
    </>
  );
}
