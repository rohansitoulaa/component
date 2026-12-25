"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { siteName } from "@/site";
import { Flight, openWings, type BirdPart } from "./magpie-flight";
import { focusRing } from "./styles";

const sheet = { href: "/logo/magpie.webp", width: 326, height: 400, scale: 5 };

/**
 * The painted layers from back to front. Each has its place in the drawing
 * (x, y, width, height) and its place on the sheet.
 */
const layers: [BirdPart, number, number, number, number, number, number][] = [
  ["handFar", 735, -213, 440, 500, 202, 162],
  ["armFar", 758, 35, 520, 560, 2, 162],
  ["tail", 85, 640, 760, 360, 2, 278],
  ["legFar", 865, 720, 140, 220, 294, 278],
  ["legNear", 990, 730, 180, 220, 2, 354],
  ["body", 600, 30, 820, 780, 2, 2],
  ["fold", 635, 335, 660, 340, 158, 278],
  ["hand", 735, -213, 440, 500, 110, 162],
  ["arm", 758, 35, 520, 560, 170, 2],
];

/** How long one tap keeps the bird in the air. */
const hopMs = 480;

/** The site name with its magpie, which flies on the spot while hovered. */
export function Logo({
  onNavigate,
  className,
}: {
  onNavigate?: () => void;
  className?: string;
}) {
  const link = useRef<HTMLAnchorElement>(null);
  const parts = useRef<Partial<Record<BirdPart, SVGGElement>>>({});

  useEffect(() => {
    const anchor = link.current;
    if (!anchor) return;
    const flight = new Flight(parts.current as Record<BirdPart, SVGGElement>);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let hovered = false;
    let hopUntil = 0;

    function tick(now: number) {
      // The link can vanish under the pointer, as when the menu closes.
      if (hovered && !anchor?.matches(":hover")) hovered = false;
      const playing =
        hovered || now < hopUntil || !!anchor?.matches(":focus-visible");
      const dt = Math.min(0.04, Math.max(0, (now - last) / 1000));
      last = now;
      if (reduced.matches) flight.rest();
      else if (flight.step(playing, dt)) {
        frame = requestAnimationFrame(tick);
        return;
      }
      frame = 0;
    }

    function start() {
      if (frame || reduced.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function onEnter(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      hovered = true;
      start();
    }

    function onLeave() {
      hovered = false;
    }

    function onDown(event: PointerEvent) {
      if (event.pointerType !== "touch") return;
      hopUntil = performance.now() + hopMs;
      start();
    }

    anchor.addEventListener("pointerenter", onEnter);
    anchor.addEventListener("pointerleave", onLeave);
    anchor.addEventListener("pointerdown", onDown);
    anchor.addEventListener("focus", start);
    return () => {
      cancelAnimationFrame(frame);
      flight.rest();
      anchor.removeEventListener("pointerenter", onEnter);
      anchor.removeEventListener("pointerleave", onLeave);
      anchor.removeEventListener("pointerdown", onDown);
      anchor.removeEventListener("focus", start);
    };
  }, []);

  return (
    <Link
      ref={link}
      href="/"
      onClick={onNavigate}
      className={cn(
        "flex h-12 w-fit items-center gap-2 rounded-md px-2 text-lg font-semibold",
        focusRing,
        className,
      )}
    >
      <svg
        aria-hidden
        viewBox="91 38 1323 949"
        className="w-16 overflow-visible"
        // A thin light edge keeps the dark plumage visible on a dark page.
        style={{
          filter:
            "drop-shadow(0 0 0.6px light-dark(transparent, rgb(250 236 214 / 0.75)))",
        }}
      >
        <g
          ref={(node) => {
            if (node) parts.current.bird = node;
          }}
        >
          {layers.map(([name, x, y, width, height, sheetX, sheetY]) => (
            <g
              key={name}
              ref={(node) => {
                if (node) parts.current[name] = node;
              }}
              opacity={openWings.includes(name) ? 0 : undefined}
            >
              <svg
                x={x}
                y={y}
                width={width}
                height={height}
                viewBox={`${sheetX} ${sheetY} ${width / sheet.scale} ${height / sheet.scale}`}
              >
                <image
                  href={sheet.href}
                  width={sheet.width}
                  height={sheet.height}
                />
              </svg>
            </g>
          ))}
        </g>
      </svg>
      {siteName}
    </Link>
  );
}
