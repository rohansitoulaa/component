"use client";

import {
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "@/lib/utils";
import { SegmentedControl } from "@/library/segmented-control/segmented-control";
import type { FrameSize, Heights } from "@/registry/pictures";
import { focusRing, switchClass } from "./styles";

/** The same sizes are in scripts/previews.mjs. */
export const frames: Record<FrameSize, { width: number; screen: number }> = {
  phone: { width: 375, screen: 812 },
  tablet: { width: 768, screen: 1024 },
  desktop: { width: 1440, screen: 900 },
};

const sizes = [
  { value: "phone", label: "Phone" },
  { value: "tablet", label: "Tablet" },
  { value: "desktop", label: "Desktop" },
] satisfies { value: FrameSize; label: string }[];

/** Desktop would be scaled down too far to read here. */
const small = "(width < 64rem)";

function subscribe(onChange: () => void) {
  const query = matchMedia(small);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Null on the server, which doesn't know the screen. */
export function useFirstSize() {
  return useSyncExternalStore<FrameSize | null>(
    subscribe,
    () => (matchMedia(small).matches ? "phone" : "desktop"),
    () => null,
  );
}

/**
 * The size of each frame. In CSS, so it's right in the first paint, before any
 * script runs. Some sections are taller for a finger, whose targets are larger.
 */
function getFrameCss(
  id: string,
  fillsScreen: boolean,
  opensIn: FrameSize,
  heights?: Heights,
) {
  const rule = (size: FrameSize, pointer: keyof Heights, when: string) => {
    const { width, screen } = frames[size];
    const height = heights?.[pointer][size] ?? screen;
    const page = fillsScreen ? `;--screen:${screen}` : "";
    return `[id="${id}"]${when}{--width:${width};--height:${height}${page}}`;
  };
  const rules = (pointer: keyof Heights) => [
    // Until the page knows which one it is.
    rule(opensIn, pointer, ""),
    `@media ${small}{${rule("phone", pointer, "")}}`,
    ...sizes.map(({ value }) => rule(value, pointer, `[data-size=${value}]`)),
  ];
  return [
    ...rules("fine"),
    `@media (pointer:coarse){${rules("coarse").join("")}}`,
  ].join("");
}

/**
 * A page in a frame as wide as a phone, a tablet or a computer, so that its
 * breakpoints are real. It is scaled down where there is less room.
 */
export function ScreenFrame({
  id,
  frame,
  stage,
  title,
  src,
  fullScreenHref,
  size,
  onSizeChange,
  fillsScreen,
  opensIn = "desktop",
  heights,
  height,
  children,
}: {
  id: string;
  frame: RefObject<HTMLIFrameElement | null>;
  stage?: RefObject<HTMLDivElement | null>;
  title: string;
  /** What it starts with. It must not change, or the frame loads again. */
  src: string;
  fullScreenHref: string;
  size: FrameSize | null;
  onSizeChange: (size: FrameSize) => void;
  /** Its page is as tall as a screen. */
  fillsScreen: boolean;
  opensIn?: FrameSize;
  heights?: Heights;
  /** What the page reported. */
  height?: number;
  /** A control before the sizes. */
  children?: ReactNode;
}) {
  return (
    <>
      {/* In the row above, where there is room. */}
      <div
        className={cn(
          "flex items-center justify-between gap-2",
          children
            ? "flex-wrap"
            : "lg:absolute lg:right-0 lg:bottom-full lg:mb-4",
        )}
      >
        {children}
        <div className="flex min-w-0 grow flex-wrap items-center justify-between gap-2 sm:grow-0">
          <SegmentedControl
            label="Screen"
            options={sizes}
            value={size}
            onValueChange={(next) => onSizeChange(next as FrameSize)}
            bounce={0}
            className={cn(switchClass, "max-sm:[&_label]:px-3")}
          />
          <a
            href={fullScreenHref}
            target="_blank"
            className={cn(
              "-mr-3 flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground pointer-coarse:min-h-11",
              focusRing,
            )}
          >
            Full screen
            <span className="sr-only"> in a new tab</span>
          </a>
        </div>
      </div>
      <div className="@container overflow-hidden rounded-xl border border-border bg-muted">
        <style>{getFrameCss(id, fillsScreen, opensIn, heights)}</style>
        {/* The outline shows beside a narrow frame. On a full one it is cut off. */}
        <div
          ref={stage}
          id={id}
          data-size={size ?? undefined}
          style={height ? ({ "--height": height } as CSSProperties) : undefined}
          className="relative mx-auto h-[min(var(--height)*1px,var(--height)*100cqw/var(--width))] w-[min(100%,var(--width)*1px)] overflow-hidden outline outline-border"
        >
          {/* tan(atan2()) turns two lengths into the number that scale takes. */}
          <iframe
            ref={frame}
            title={title}
            src={src}
            className="absolute top-0 left-0 h-[calc(var(--screen,var(--height))*1px)] w-[calc(var(--width)*1px)] origin-top-left scale-[min(1,tan(atan2(100cqw,var(--width)*1px)))] bg-background"
          />
        </div>
      </div>
    </>
  );
}
