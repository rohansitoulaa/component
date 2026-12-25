"use client";

import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

/** The space between two messages once they are spread out, in pixels. */
const gap = 8;
/** How far each one further back sticks out of the stack, in pixels. */
const peek = 10;
/** How much smaller each one further back is. */
const shrink = 0.05;
/** From this speed on a flick sends it away, in pixels per millisecond. */
const flick = 0.3;
/** Dragged further than this share of its width, it goes. */
const farOut = 0.4;
/** Until it is taken off the page, once it has started to leave. */
const leaveTime = 250;

type Kind = "plain" | "success" | "error" | "loading";

export type ToastOptions = {
  /** A second line. */
  description?: ReactNode;
  /** One button, such as Undo. Pressing it also sends the message away. */
  action?: { label: string; onClick: () => void };
  /** How long it stays, in milliseconds. Infinity keeps it until it's sent away. */
  duration?: number;
  /** The id of one that is on the screen, to change it in place. */
  id?: string;
};

type Message = ToastOptions & {
  id: string;
  title: ReactNode;
  kind: Kind;
  /** Goes up with every message and every change. */
  stamp: number;
  leaving?: boolean;
};

/* The messages are kept here, so that any file can send one. */
let messages: readonly Message[] = [];
let count = 0;
/** Every `<Toast />` on the page. Only the first one shows the messages. */
let hosts: readonly symbol[] = [];
const listeners = new Set<() => void>();

function set(next: readonly Message[]) {
  messages = next;
  listeners.forEach((listener) => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function send(kind: Kind, title: ReactNode, options: ToastOptions = {}) {
  count += 1;
  const id = options.id ?? `toast-${count}`;
  const message = { ...options, id, title, kind, stamp: count };
  const isThere = messages.some((each) => each.id === id && !each.leaving);
  set(
    isThere
      ? messages.map((each) => (each.id === id ? message : each))
      : [message, ...messages.filter((each) => each.id !== id)],
  );
  return id;
}

function dismiss(id: string) {
  const message = messages.find((each) => each.id === id);
  if (!message || message.leaving) return;
  const { stamp } = message;
  set(
    messages.map((each) =>
      each.id === id ? { ...each, leaving: true } : each,
    ),
  );
  setTimeout(() => {
    // The same id may have been sent again since.
    set(messages.filter((each) => each.id !== id || each.stamp !== stamp));
  }, leaveTime);
}

/** Says that it's on its way, and then in the same place how it ended. */
function promise<T>(
  doing: Promise<T>,
  text: {
    loading: ReactNode;
    success: ReactNode | ((value: T) => ReactNode);
    error: ReactNode | ((error: unknown) => ReactNode);
  },
  options?: Omit<ToastOptions, "id">,
) {
  const id = send("loading", text.loading);
  doing.then(
    (value) => {
      // Sent away in the meantime, it stays away.
      if (!messages.some((each) => each.id === id && !each.leaving)) return;
      const { success } = text;
      const title = typeof success === "function" ? success(value) : success;
      send("success", title, { ...options, id });
    },
    (reason: unknown) => {
      // A failure is always shown.
      const { error } = text;
      const title = typeof error === "function" ? error(reason) : error;
      send("error", title, { id });
    },
  );
  return id;
}

/** Sends a message from anywhere, and returns its id. */
export const toast = Object.assign(
  (title: ReactNode, options?: ToastOptions) => send("plain", title, options),
  {
    success: (title: ReactNode, options?: ToastOptions) =>
      send("success", title, options),
    error: (title: ReactNode, options?: ToastOptions) =>
      send("error", title, options),
    loading: (title: ReactNode, options?: ToastOptions) =>
      send("loading", title, options),
    promise,
    dismiss,
  },
);

const places = {
  "bottom-right": "bottom-0 right-0",
  "bottom-center": "bottom-0 inset-x-0 sm:mx-auto",
  "bottom-left": "bottom-0 left-0",
  "top-right": "top-0 right-0",
  "top-center": "top-0 inset-x-0 sm:mx-auto",
  "top-left": "top-0 left-0",
};

export interface ToastProps {
  /** Where the messages show on a computer. A phone uses the full width. */
  position?:
    | "bottom-right"
    | "bottom-center"
    | "bottom-left"
    | "top-right"
    | "top-center"
    | "top-left";
  /** How long each one stays, in milliseconds. One with a button or an error stays twice as long. */
  duration?: number;
  /** The most that show at once. The rest wait behind them. */
  limit?: number;
  /** How long one takes to arrive, in milliseconds. */
  speed?: number;
  /** What screen readers call the place. F8 goes there. */
  label?: string;
  /** Names the button that sends one away. */
  dismissLabel?: string;
  /** Styles each message. */
  className?: string;
}

/** The place where the messages show. Put it on the page once. */
export function Toast({
  position = "bottom-right",
  duration = 5000,
  limit = 3,
  speed = 250,
  label = "Messages, F8",
  dismissLabel = "Dismiss",
  className,
}: ToastProps) {
  const [self] = useState(() => Symbol("toast"));
  /** A box that moves into an open dialog, where the rest can't be pressed. */
  const [box, setBox] = useState<HTMLElement>();
  const home = useRef<HTMLSpanElement>(null);
  const region = useRef<HTMLElement>(null);
  const all = useSyncExternalStore(
    subscribe,
    () => messages,
    () => messages,
  );
  const isFirst = useSyncExternalStore(
    subscribe,
    () => hosts[0] === self,
    () => false,
  );
  const shown = isFirst ? all : [];
  const live = shown.filter(({ leaving }) => !leaving);

  /** What spreads the stack out and stops the time. */
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [away, setAway] = useState(false);
  const open = (hovered || focused) && live.length > 1;
  const [heights, setHeights] = useState<Record<string, number>>({});
  /** Had the focus before it came here. */
  const before = useRef<HTMLElement>(null);
  const [said, setSaid] = useState<{ message: Message; text: string }>();

  useEffect(() => {
    hosts = [...hosts, self];
    const element = document.createElement("div");
    home.current?.append(element);
    // The box can only be made here, and it's needed to show anything.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBox(element);
    set(messages);
    return () => {
      hosts = hosts.filter((host) => host !== self);
      element.remove();
      set(messages);
    };
  }, [self]);

  const hasAny = shown.length > 0;
  useLayoutEffect(() => {
    const element = region.current;
    const place = home.current;
    if (!box || !element || !hasAny) return;
    let frame = 0;

    function settle() {
      const dialogs = [...document.querySelectorAll("dialog:modal")];
      const inFocus = document.activeElement?.closest("dialog:modal");
      const host = inFocus ?? dialogs.at(-1) ?? place;
      const isOpen = element!.matches(":popover-open");
      if (!host || (isOpen && box!.parentElement === host)) return;
      const focusedOne = element!.contains(document.activeElement)
        ? (document.activeElement as HTMLElement)
        : null;
      if (box!.parentElement !== host) host.append(box!);
      if (element!.matches(":popover-open")) element!.hidePopover();
      if (isOpen) {
        // They were there already, so they don't arrive once more.
        element!.dataset.still = "";
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() => delete element!.dataset.still);
        });
      }
      element!.showPopover();
      focusedOne?.focus({ preventScroll: true });
    }

    settle();
    // Dialogs open and close while a message is there.
    const watcher = new MutationObserver(settle);
    watcher.observe(document.body, {
      subtree: true,
      childList: true,
      attributeFilter: ["open"],
    });
    return () => {
      watcher.disconnect();
      cancelAnimationFrame(frame);
      delete element.dataset.still;
      if (element.matches(":popover-open")) element.hidePopover();
      place?.append(box);
    };
  }, [box, hasAny]);

  // Said a moment later, once the box is where it can be heard.
  const latest = live.toSorted((a, b) => b.stamp - a.stamp).at(0);
  const latestStamp = latest?.stamp;
  const say = useEffectEvent(() => {
    if (!latest || said?.message.stamp === latest.stamp) return;
    const words = region.current?.querySelector(
      `[data-toast="${CSS.escape(latest.id)}"] [data-words]`,
    );
    setSaid({ message: latest, text: words?.textContent ?? "" });
  });
  useEffect(() => {
    if (latestStamp === undefined) return;
    const timer = setTimeout(() => say(), 100);
    return () => clearTimeout(timer);
  }, [latestStamp]);

  useEffect(() => {
    const update = () => setAway(document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  const goThere = useEffectEvent(() => {
    region.current
      ?.querySelector<HTMLElement>("li:not([inert]) button")
      ?.focus();
  });
  useEffect(() => {
    if (!hasAny) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "F8" || event.defaultPrevented) return;
      event.preventDefault();
      goThere();
    }
    // A finger has no way to leave the stack but to press elsewhere.
    function onPointerDown({ target }: PointerEvent) {
      if (!region.current?.contains(target as Node)) setHovered(false);
    }
    addEventListener("keydown", onKeyDown);
    addEventListener("pointerdown", onPointerDown);
    return () => {
      removeEventListener("keydown", onKeyDown);
      removeEventListener("pointerdown", onPointerDown);
      setHovered(false);
      setFocused(false);
    };
  }, [hasAny]);

  const [setHeight] = useState(() => (id: string, height: number) => {
    setHeights((old) => (old[id] === height ? old : { ...old, [id]: height }));
  });

  function leave(id: string) {
    // The button that was pressed goes away, so focus moves on first.
    const element = region.current?.querySelector(
      `[data-toast="${CSS.escape(id)}"]`,
    );
    if (element?.contains(document.activeElement)) {
      const at = live.findIndex((message) => message.id === id);
      const next = live[at + 1] ?? live[at - 1];
      const button =
        next &&
        region.current?.querySelector<HTMLElement>(
          `[data-toast="${CSS.escape(next.id)}"] button`,
        );
      (button || before.current)?.focus({ preventScroll: true });
    }
    dismiss(id);
  }

  const atTop = position.startsWith("top");
  const front = live.length > 0 ? (heights[live[0].id] ?? 0) : 0;
  const total = live
    .slice(0, limit)
    .reduce((sum, { id }) => sum + (heights[id] ?? 0) + gap, -gap);
  const depth = Math.min(live.length, limit) - 1;

  return (
    <>
      <span ref={home} className="contents" />
      {box &&
        createPortal(
          <>
            <div role="status" className="sr-only">
              {said && said.message.kind !== "error" && (
                <p key={said.message.stamp}>{said.text}</p>
              )}
            </div>
            <div role="alert" className="sr-only">
              {said?.message.kind === "error" && (
                <p key={said.message.stamp}>{said.text}</p>
              )}
            </div>
            <section
              ref={region}
              popover="manual"
              aria-label={label}
              className={cn(
                "group/toasts pointer-events-none fixed inset-auto z-50 m-0 w-full max-w-none overflow-visible border-0 bg-transparent p-4 text-left text-base font-normal whitespace-normal text-popover-foreground sm:w-100",
                atTop
                  ? "pt-[max(1rem,env(safe-area-inset-top))]"
                  : "pb-[max(1rem,env(safe-area-inset-bottom))]",
                places[position],
              )}
            >
              <ol
                // Takes the mouse between two messages as well.
                style={{
                  height: Math.max(open ? total : front + depth * peek, 0),
                }}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setHovered(true);
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === "mouse" && event.buttons === 0) {
                    setHovered(false);
                  }
                }}
                onPointerDown={(event) => {
                  if (event.pointerType !== "mouse") setHovered(true);
                }}
                onFocus={(event) => {
                  const from = event.relatedTarget as HTMLElement | null;
                  if (from && !event.currentTarget.contains(from)) {
                    before.current = from;
                  }
                  if (event.target.matches(":focus-visible")) setFocused(true);
                }}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    setFocused(false);
                  }
                }}
                className="pointer-events-auto relative isolate"
              >
                {shown.map((message, order) => {
                  const infront = live.filter(
                    (other) =>
                      other.id !== message.id && shown.indexOf(other) < order,
                  );
                  return (
                    <Item
                      key={message.id}
                      message={message}
                      index={infront.length}
                      z={shown.length - order}
                      offset={infront.reduce(
                        (sum, { id }) => sum + (heights[id] ?? 0) + gap,
                        0,
                      )}
                      front={front}
                      height={heights[message.id] ?? 0}
                      open={open}
                      hidden={infront.length >= limit}
                      paused={hovered || focused || away}
                      atTop={atTop}
                      duration={duration}
                      speed={speed}
                      dismissLabel={dismissLabel}
                      onHeight={setHeight}
                      onLeave={leave}
                      className={className}
                    />
                  );
                })}
              </ol>
            </section>
          </>,
          box,
        )}
    </>
  );
}

function Item({
  message,
  index,
  z,
  offset,
  front,
  height,
  open,
  hidden,
  paused,
  atTop,
  duration: usual,
  speed,
  dismissLabel,
  onHeight,
  onLeave,
  className,
}: {
  message: Message;
  /** How many are in front of it. */
  index: number;
  z: number;
  /** Their height together, in pixels. */
  offset: number;
  /** The height of the first one, and its own. */
  front: number;
  height: number;
  open: boolean;
  /** Too far back to show. */
  hidden: boolean;
  paused: boolean;
  atTop: boolean;
  duration: number;
  speed: number;
  dismissLabel: string;
  onHeight: (id: string, height: number) => void;
  onLeave: (id: string) => void;
  className?: string;
}) {
  const { id, title, description, action, kind, stamp, leaving } = message;
  const card = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const swipe = useSwipe(card, setDragging, () => onLeave(id));

  useLayoutEffect(() => {
    const element = card.current;
    if (!element) return;
    const measure = () => onHeight(id, element.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [id, onHeight]);

  const longer = action || kind === "error" ? 2 : 1;
  const time =
    kind === "loading" ? Infinity : (message.duration ?? usual * longer);
  const left = useRef(time);
  // Before the timer below, which goes on with what is left.
  useEffect(() => {
    left.current = time;
  }, [time, stamp]);
  const isWaiting = paused || dragging || hidden || leaving;
  const timeUp = useEffectEvent(() => onLeave(id));
  useEffect(() => {
    if (isWaiting || left.current === Infinity) return;
    const start = performance.now();
    const timer = setTimeout(() => timeUp(), left.current);
    return () => {
      clearTimeout(timer);
      left.current -= performance.now() - start;
    };
  }, [isWaiting, time, stamp]);

  // Stacked, the outer edges line up, and what sticks out behind the first one
  // is cut off.
  const way = atTop ? 1 : -1;
  const behind = way * (front + index * peek - height);
  const y = open ? way * offset : index === 0 ? 0 : behind;
  const cut = open || index === 0 ? 0 : Math.max(height - front, 0);

  return (
    <li
      data-toast={id}
      inert={hidden || leaving || (!open && index > 0)}
      style={
        {
          "--toast-y": `${y}px`,
          "--toast-in": `${speed}ms`,
          zIndex: z,
          scale: open ? 1 : 1 - Math.min(index, 3) * shrink,
          clipPath: atTop
            ? `inset(${cut}px -2rem -2rem -2rem)`
            : `inset(-2rem -2rem ${cut}px -2rem)`,
        } as CSSProperties
      }
      className={cn(
        "absolute inset-x-0 translate-y-(--toast-y) transition-[translate,scale,opacity,clip-path] duration-(--toast-in) ease-(--ease) group-data-still/toasts:transition-none motion-reduce:transition-opacity motion-reduce:duration-150 starting:opacity-0",
        atTop
          ? "top-0 origin-bottom motion-safe:starting:-translate-y-full"
          : "bottom-0 origin-top motion-safe:starting:translate-y-full",
        (hidden || leaving) && "opacity-0",
        // It leaves the way it came, unless it was swiped or is further back.
        leaving && "duration-180",
        leaving &&
          index === 0 &&
          "motion-safe:not-has-data-swiped:[&]:translate-y-(--toast-out)",
        leaving && (atTop ? "[--toast-out:-60%]" : "[--toast-out:60%]"),
      )}
    >
      <div
        ref={card}
        {...swipe}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          // Only the message goes, and not a dialog around it.
          event.preventDefault();
          event.stopPropagation();
          onLeave(id);
        }}
        className={cn(
          "flex touch-pan-y items-start gap-3 rounded-xl border border-border bg-popover py-2 pr-2 pl-4 shadow-base select-none",
          className,
        )}
      >
        {kind !== "plain" && <Mark kind={kind} />}
        <div data-words className="min-w-0 grow py-1.5 leading-6 wrap-anywhere">
          <p className="font-medium text-pretty">{title}</p>
          {description && (
            <p className="text-pretty text-muted-foreground"> {description}</p>
          )}
        </div>
        {action && (
          <button
            type="button"
            onClick={() => {
              action.onClick();
              onLeave(id);
            }}
            className="relative h-9 shrink-0 cursor-pointer touch-manipulation rounded-lg bg-secondary px-3 text-sm font-semibold whitespace-nowrap text-secondary-foreground transition-[background-color,scale] duration-(--duration) ease-(--ease) [-webkit-tap-highlight-color:transparent] hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring motion-safe:active:scale-[0.97] motion-reduce:transition-colors motion-reduce:duration-150 pointer-coarse:after:absolute pointer-coarse:after:-inset-y-1 pointer-coarse:after:inset-x-0"
          >
            {action.label}
          </button>
        )}
        <button
          type="button"
          aria-label={dismissLabel}
          onClick={() => onLeave(id)}
          className="relative grid size-9 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-lg text-muted-foreground transition-[background-color,color,scale] duration-(--duration) ease-(--ease) [-webkit-tap-highlight-color:transparent] hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-95 motion-reduce:transition-colors motion-reduce:duration-150 pointer-coarse:after:absolute pointer-coarse:after:-inset-1"
        >
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            className="size-4.5"
          >
            <path d="m5 5 10 10M15 5 5 15" />
          </svg>
        </button>
      </div>
    </li>
  );
}

const marks = {
  loading: "M10 3a7 7 0 1 1-7 7",
  success: "m4.5 10.5 3.8 3.8 7.2-8",
  error: "M10 5.5v5.5m0 3.4v.1",
};

/** All three are there, so that one can turn into the next. */
function Mark({ kind }: { kind: Exclude<Kind, "plain"> }) {
  return (
    <span
      aria-hidden
      className="mt-2 grid size-5 shrink-0 *:col-start-1 *:row-start-1"
    >
      {(["loading", "success", "error"] as const).map((each) => (
        <svg
          key={each}
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth={each === "loading" ? 2 : 2.25}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "size-5 transition-[opacity,scale] duration-200 ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150",
            each === "loading" && "text-muted-foreground",
            each === "loading" &&
              kind === each &&
              "animate-spin motion-reduce:animate-pulse",
            each === "success" && "text-primary",
            each === "error" && "text-destructive",
            kind !== each && "opacity-0 motion-safe:scale-50",
          )}
        >
          {each === "error" && (
            <circle cx="10" cy="10" r="8" strokeWidth="1.5" />
          )}
          <path
            d={marks[each]}
            strokeWidth={each === "error" ? 1.75 : undefined}
          />
        </svg>
      ))}
    </span>
  );
}

function move(element: HTMLElement, offset: number, transition: string) {
  element.style.transition = transition;
  element.style.translate = `${offset}px`;
}

/** Moves a message with the finger, sideways. The styles are set by hand,
    because React is too slow for every move. */
function useSwipe(
  card: React.RefObject<HTMLDivElement | null>,
  onDragging: (dragging: boolean) => void,
  onAway: () => void,
) {
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    base: number;
    offset: number;
    held: boolean;
    trail: { time: number; offset: number }[];
  }>(undefined);
  const justDragged = useRef(false);

  function hold(event: React.PointerEvent, offset: number) {
    const element = card.current;
    if (!drag.current || !element) return;
    drag.current.held = true;
    drag.current.base = offset;
    drag.current.x = event.clientX;
    move(element, offset, "none");
    element.setPointerCapture(event.pointerId);
    onDragging(true);
  }

  function end(event: React.PointerEvent) {
    const now = drag.current;
    const element = card.current;
    if (!now || !element || now.id !== event.pointerId) return;
    drag.current = undefined;
    if (!now.held) return;
    justDragged.current = true;
    onDragging(false);
    const { offset, trail } = now;
    const first = trail[0];
    const time = event.timeStamp - (first?.time ?? event.timeStamp);
    const speed =
      event.type === "pointerup" && time > 0
        ? (offset - first.offset) / time
        : 0;
    const width = element.offsetWidth;
    const isFlick = Math.abs(speed) > flick;
    const goes = isFlick
      ? speed * offset > 0
      : Math.abs(offset) > width * farOut;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!goes) {
      move(
        element,
        0,
        still ? "none" : "translate 200ms cubic-bezier(0.22, 1, 0.36, 1)",
      );
      return;
    }
    element.toggleAttribute("data-swiped", true);
    if (!still) {
      // As fast as the finger was, at the start.
      const rest = width + 32 - Math.abs(offset);
      const time = (2.25 * rest) / Math.max(Math.abs(speed), 0.01);
      const duration = Math.round(Math.min(Math.max(time, 100), 200));
      move(
        element,
        Math.sign(offset) * (width + 32),
        `translate ${duration}ms cubic-bezier(0.32, 0.72, 0, 1)`,
      );
    }
    onAway();
  }

  return {
    onPointerDown(event: React.PointerEvent) {
      if (drag.current || !event.isPrimary || event.button !== 0) return;
      justDragged.current = false;
      drag.current = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        base: 0,
        offset: 0,
        held: false,
        trail: [],
      };
      // Caught on its way back.
      const { translate } = getComputedStyle(event.currentTarget);
      const offset = translate === "none" ? 0 : parseFloat(translate);
      if (offset !== 0) {
        hold(event, offset);
        drag.current.offset = offset;
      }
    },
    onPointerMove(event: React.PointerEvent) {
      const now = drag.current;
      if (!now || now.id !== event.pointerId || !card.current) return;
      const x = event.clientX - now.x;
      if (!now.held) {
        const y = Math.abs(event.clientY - now.y);
        if (Math.max(Math.abs(x), y) < 5) return;
        if (y >= Math.abs(x)) drag.current = undefined;
        else hold(event, 0);
        return;
      }
      now.offset = now.base + x;
      now.trail = now.trail.filter(({ time }) => event.timeStamp - time < 100);
      now.trail.push({ time: event.timeStamp, offset: now.offset });
      move(card.current, now.offset, "none");
    },
    onPointerUp: end,
    onPointerCancel: end,
    // Letting go over a button ends a drag. It is not a press.
    onClickCapture(event: React.MouseEvent) {
      if (!justDragged.current || event.detail === 0) return;
      justDragged.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}
