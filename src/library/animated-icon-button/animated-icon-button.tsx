"use client";

import {
  useEffect,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/* Two kinds of motion. Parts placed by --open (0 or 1) stay moved while the
   button is pointed at, and return after. The rest play once from start to
   finish, even if the pointer has left, and end where they began. */
const styles = `
.animated-icon-button :is(g, path) { transform-box: view-box; }
.animated-icon-button .held {
  transition: rotate 350ms, scale 350ms, translate 350ms, opacity 200ms;
  transition-timing-function: cubic-bezier(0.34, 1.5, 0.64, 1);
}
@media (prefers-reduced-motion: no-preference) {
  .animated-icon-button[data-playing] .play {
    animation: var(--name) var(--time) var(--curve) var(--wait) both;
  }
}
@keyframes animated-icon-drop {
  0% { translate: 0 -10px; opacity: 0; }
  15% { opacity: 1; }
  55% { translate: 0 0; opacity: 1; animation-timing-function: ease-out; }
  100% { translate: 0 4px; opacity: 0; }
}
@keyframes animated-icon-dip {
  0%, 48%, 100% { translate: 0; }
  62% { translate: 0 2px; }
  80% { translate: 0 -0.5px; }
}
@keyframes animated-icon-fly {
  0% { translate: 0; animation-timing-function: ease-out; }
  18% { translate: -2px 2px; animation-timing-function: ease-in; }
  48% { translate: 24px -24px; opacity: 1; }
  49% { translate: 24px -24px; opacity: 0; }
  50% { translate: -20px 20px; opacity: 0; }
  51% { translate: -20px 20px; opacity: 1; animation-timing-function: cubic-bezier(0.2, 0.9, 0.3, 1); }
  100% { translate: 0; }
}
@keyframes animated-icon-bubble {
  0%, 100% { scale: 1; rotate: 0deg; }
  15% { scale: 0.7; rotate: -10deg; }
  50% { scale: 1.08; rotate: 3deg; }
  75% { scale: 0.98; rotate: 0deg; }
}
@keyframes animated-icon-dot {
  0%, 100% { translate: 0; }
  40% { translate: 0 -3px; }
  70% { translate: 0 0.5px; }
}
@keyframes animated-icon-draw {
  from { stroke-dasharray: 1 1.2; stroke-dashoffset: 1.1; }
  to { stroke-dasharray: 1 1.2; stroke-dashoffset: 0; }
}
@keyframes animated-icon-blip {
  0% { stroke-dashoffset: 0.1; opacity: 1; }
  85% { opacity: 1; }
  100% { stroke-dashoffset: -1; opacity: 0; }
}
@keyframes animated-icon-spark {
  0%, 20% { scale: 0.5; opacity: 0; }
  45% { opacity: 1; }
  100% { scale: 1.25; opacity: 0; }
}
@keyframes animated-icon-look {
  0%, 100% { translate: 0; rotate: 0deg; }
  25% { translate: 2.5px -1.5px; rotate: -14deg; }
  50% { translate: 0.5px 2px; rotate: 6deg; }
  75% { translate: -2px 0; rotate: 12deg; }
}
@keyframes animated-icon-spin { to { rotate: 360deg; } }
@keyframes animated-icon-wiggle {
  0%, 100% { rotate: 0deg; }
  20% { rotate: 14deg; }
  40% { rotate: -11deg; }
  60% { rotate: 7deg; }
  80% { rotate: -3deg; }
}
@keyframes animated-icon-hop {
  0%, 100% { translate: 0; scale: 1; }
  15% { scale: 1.1 0.88; }
  45% { translate: 0 -22%; scale: 0.96 1.06; }
  80% { translate: 0; scale: 1.06 0.94; }
}
@keyframes animated-icon-pop {
  0%, 100% { scale: 1; }
  30% { scale: 0.85; }
  60% { scale: 1.18; }
}
@keyframes animated-icon-nudge {
  0%, 100% { translate: 0; }
  40% { translate: 16% 0; }
  75% { translate: -4% 0; }
}`;

function play(name: string, time: number, wait = 0, curve = "ease-in-out") {
  return {
    className: "play",
    style: {
      "--name": `animated-icon-${name}`,
      "--time": `${time}ms`,
      "--wait": `${wait}ms`,
      "--curve": curve,
    } as CSSProperties,
  };
}

/** Parts that show only while the icon moves take the accent colour. */
const accent = "stroke-(--icon-accent)";

const icons = {
  trash: (
    <>
      <g className="held origin-[19.5px_6.5px] rotate-[calc(var(--open)*26deg)]">
        <path d="M4 6.5h16M9 6.5V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v1.5" />
      </g>
      <path d="M6 9.5l.7 9.1a2 2 0 0 0 2 1.9h6.6a2 2 0 0 0 2-1.9l.7-9.1M10 12v5M14 12v5" />
    </>
  ),
  mail: (
    <>
      <path d="M3.5 8v9.5a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2V8" />
      <path
        d="M3.5 8a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2"
        className="held opacity-[calc(1-var(--open))]"
      />
      <path
        d="M8 9.5h8M8 13h5"
        className={cn(
          accent,
          "held translate-y-[calc((1-var(--open))*5px)] opacity-(--open)",
        )}
      />
      <path
        d="m3.5 8 8.5 6 8.5-6"
        className="held origin-[12px_8px] scale-y-[calc(1-var(--open)*2)]"
      />
    </>
  ),
  inbox: (
    <>
      <g {...play("dip", 700)}>
        <path d="M3.5 13.5h5l1.5 2.5h4l1.5-2.5h5v4a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-4l2.4-7A2 2 0 0 1 7.8 5h8.4a2 2 0 0 1 1.9 1.5l2.4 7" />
      </g>
      <g opacity={0} {...play("drop", 700, 0, "ease-in")}>
        <path d="M9 7.5h6v4H9z" className={accent} />
      </g>
    </>
  ),
  send: (
    <g {...play("fly", 800)}>
      <path d="M20.5 3.5 3.5 9.5l7 4 4 7 6-17ZM10.5 13.5l3.5-3.5" />
    </g>
  ),
  chat: (
    <g className="play origin-[7px_19px]" style={play("bubble", 650).style}>
      <path d="M5.5 4.5h13a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11L6.5 20v-3.5h-1a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" />
      {[8, 12, 16].map((x, index) => (
        <path
          key={x}
          d={`M${x} 10.5h.01`}
          strokeWidth={2.25}
          {...play("dot", 450, 300 + index * 110)}
        />
      ))}
    </g>
  ),
  checks: (
    <>
      <path
        d="m2.5 12.5 4.5 4.5L16 8"
        pathLength={1}
        {...play("draw", 350, 0, "ease-out")}
      />
      <path
        d="m11.5 16.5.5.5L21 8"
        pathLength={1}
        {...play("draw", 350, 280, "ease-out")}
      />
    </>
  ),
  pulse: (
    <>
      <path
        d="M2.5 12h4.5l2.5-7.5 5 15L17 12h4.5"
        pathLength={1}
        {...play("draw", 900, 0, "linear")}
      />
      <path
        d="M2.5 12h4.5l2.5-7.5 5 15L17 12h4.5"
        pathLength={1}
        strokeDasharray="0.1 2"
        opacity={0}
        className={cn("play", accent)}
        style={play("blip", 900, 0, "linear").style}
      />
    </>
  ),
  plus: (
    <>
      <path
        d="M12 5v14M5 12h14"
        className="held origin-[12px_12px] rotate-[calc(var(--open)*90deg)]"
      />
      <g
        opacity={0}
        className="play origin-[12px_12px]"
        style={play("spark", 500).style}
      >
        <path
          d="m6 6-1.5-1.5M18 6l1.5-1.5M6 18l-1.5 1.5M18 18l1.5 1.5"
          className={accent}
        />
      </g>
    </>
  ),
  search: (
    <g className="play origin-[10.5px_10.5px]" style={play("look", 900).style}>
      <path d="M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM15.2 15.2l5.3 5.3" />
    </g>
  ),
  settings: (
    // Eight teeth, so three of them round looks the same as the start.
    <g className="held origin-[12px_12px] rotate-[calc(var(--open)*135deg)]">
      <path d="M10.6 5.8 10.7 3.1h2.6l.1 2.7 2 .8 2-1.8 1.8 1.8-1.8 2 .8 2 2.7.1v2.6l-2.7.1-.8 2 1.8 2-1.8 1.8-2-1.8-2 .8-.1 2.7h-2.6l-.1-2.7-2-.8-2 1.8-1.8-1.8 1.8-2-.8-2-2.7-.1v-2.6l2.7-.1.8-2-1.8-2 1.8-1.8 2 1.8ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </g>
  ),
};

const variants = {
  primary:
    "bg-primary text-primary-foreground [--icon-accent:currentColor] enabled:hover:bg-primary/85",
  outline:
    "border border-border bg-card text-card-foreground [--icon-accent:var(--primary)] enabled:hover:bg-accent enabled:hover:text-accent-foreground",
  ghost:
    "text-foreground [--icon-accent:var(--primary)] enabled:hover:bg-accent enabled:hover:text-accent-foreground",
  destructive:
    "text-destructive [--icon-accent:currentColor] enabled:hover:bg-destructive enabled:hover:text-destructive-foreground",
};

const sizes = {
  sm: "size-8 [&_svg]:size-4",
  md: "size-10 [&_svg]:size-5",
  lg: "size-12 [&_svg]:size-6",
};

/** Sends an icon that is still playing back to its first frame. */
function replay(button: HTMLButtonElement) {
  for (const animation of button.getAnimations({ subtree: true })) {
    if (!(animation instanceof CSSAnimation)) continue;
    animation.currentTime = 0;
    animation.play();
  }
}

export interface AnimatedIconButtonProps extends ComponentProps<"button"> {
  /** Says what the button does. Read by screen readers and shown on hover. */
  label: string;
  /** A built-in icon, moving in its own way. */
  icon?:
    | "trash"
    | "mail"
    | "inbox"
    | "send"
    | "chat"
    | "checks"
    | "pulse"
    | "plus"
    | "search"
    | "settings";
  /** Your own icon, used instead of a built-in one. An svg is sized to fit. */
  children?: ReactNode;
  /** How your own icon moves. Built-in icons ignore it. */
  motion?: "wiggle" | "hop" | "pop" | "nudge" | "spin";
  /** How much the button stands out. */
  variant?: "primary" | "outline" | "ghost" | "destructive";
  /** Width and height. */
  size?: "sm" | "md" | "lg";
}

export function AnimatedIconButton({
  label,
  icon = "plus",
  children,
  motion = "wiggle",
  variant = "ghost",
  size = "md",
  type = "button",
  className,
  onPointerEnter,
  onPointerDown,
  onFocus,
  ...props
}: AnimatedIconButtonProps) {
  // Counts plays, so a second one starts the time again.
  const [plays, setPlays] = useState(0);

  // As long as the slowest icon.
  useEffect(() => {
    if (plays === 0) return;
    const timer = setTimeout(() => setPlays(0), 1000);
    return () => clearTimeout(timer);
  }, [plays]);

  function start(button: HTMLButtonElement) {
    if (!button.matches(":disabled")) setPlays(plays + 1);
  }

  return (
    <>
      <style href="animated-icon-button" precedence="component">
        {styles}
      </style>
      <button
        title={label}
        {...props}
        type={type}
        aria-label={label}
        data-playing={plays > 0 || undefined}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") start(event.currentTarget);
          onPointerEnter?.(event);
        }}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse") {
            replay(event.currentTarget);
            start(event.currentTarget);
          }
          onPointerDown?.(event);
        }}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) {
            start(event.currentTarget);
          }
          onFocus?.(event);
        }}
        className={cn(
          "animated-icon-button inline-grid shrink-0 cursor-pointer place-items-center rounded-lg transition-[background-color,color,scale] duration-(--duration) ease-(--ease) select-none [--open:0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 motion-safe:focus-visible:[--open:1] motion-safe:enabled:hover:[--open:1] motion-safe:enabled:data-playing:[--open:1] motion-reduce:transition-none",
          variants[variant],
          sizes[size],
          className,
        )}
      >
        {children ? (
          <span aria-hidden {...play(motion, 600)}>
            {children}
          </span>
        ) : (
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={icon === "send" ? "overflow-hidden" : "overflow-visible"}
          >
            {icons[icon]}
          </svg>
        )}
      </button>
    </>
  );
}
