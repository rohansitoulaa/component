"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type RefObject,
} from "react";
import { cn } from "@/lib/utils";
import { SegmentedControl } from "@/library/segmented-control/segmented-control";
import type { Options } from "@/registry/define";
import type { FrameSize, Heights } from "@/registry/pictures";
import {
  getPreviewHref,
  type PreviewChange,
  type PreviewReport,
  type PreviewState,
} from "@/registry/preview";
import { focusRing, switchClass } from "./styles";
import { useMode } from "./use-mode";

/** The same sizes are in scripts/previews.mjs. */
const frames: Record<FrameSize, { width: number; screen: number }> = {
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
function useFirstSize() {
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
 * A section in a frame as wide as a phone, a tablet or a computer, so that its
 * breakpoints are real. It is scaled down where there is less room.
 */
export function SectionPreview({
  name,
  title,
  options,
  fillsScreen,
  opensIn = "desktop",
  heights,
  state,
  changedAt,
}: {
  name: string;
  title: string;
  options: Options;
  /** Its page is as tall as a screen, and what it leaves empty isn't shown. */
  fillsScreen: boolean;
  /** The first frame on a wide screen. */
  opensIn?: FrameSize;
  /** Unknown until its pictures are made. */
  heights?: Heights;
  state: PreviewState;
  /** When something below the frame last changed it. */
  changedAt: RefObject<number>;
}) {
  const id = useId();
  const frame = useRef<HTMLIFrameElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const mode = useMode();
  const firstSize = useFirstSize();
  const [picked, setPicked] = useState<FrameSize>();
  const size = picked ?? (firstSize === "desktop" ? opensIn : firstSize);
  /** What the frame reported, and at which size. */
  const [reported, setReported] = useState<{
    size: FrameSize;
    height: number;
  }>();
  const height = reported?.size === size ? reported.height : undefined;

  const change: PreviewChange = { type: "magpie:set", ...state, mode };
  const message = JSON.stringify(change);

  function send() {
    frame.current?.contentWindow?.postMessage(
      JSON.parse(message),
      window.location.origin,
    );
  }
  const isRecent = useEffectEvent(
    () => performance.now() - changedAt.current < 1000,
  );
  const onReport = useEffectEvent((event: MessageEvent<PreviewReport>) => {
    if (event.origin !== window.location.origin) return;
    if (event.source !== frame.current?.contentWindow) return;
    if (event.data?.type === "magpie:ready") send();
    if (event.data?.type !== "magpie:height") return;
    // It has no size while the code is shown.
    if (!size || !frame.current.offsetWidth) return;
    const next = fillsScreen
      ? Math.min(event.data.height, frames[size].screen)
      : event.data.height;
    if (next <= 0) return;
    // The controls below stay where they are when the section gets shorter.
    setReported({
      size,
      height: isRecent() ? Math.max(next, height ?? 0) : next,
    });
  });

  useEffect(() => {
    const listener = (event: MessageEvent) => onReport(event);
    window.addEventListener("message", listener);
    return () => window.removeEventListener("message", listener);
  }, []);

  // Also right away: the frame may have been ready before this was.
  const onChange = useEffectEvent(send);
  useEffect(() => onChange(), [message]);

  // The control in use stays under the finger when the section gets taller.
  const last = useRef(reported);
  useLayoutEffect(() => {
    const before = last.current;
    last.current = reported;
    if (!stage.current || !before || !reported) return;
    if (before.size !== reported.size || !isRecent()) return;
    const grown = 1 - before.height / reported.height;
    if (grown > 0) scrollBy(0, stage.current.offsetHeight * grown);
  }, [reported]);

  return (
    <>
      {/* In the row above, where there is room. */}
      <div className="flex items-center justify-between gap-2 lg:absolute lg:right-0 lg:bottom-full lg:mb-4">
        <SegmentedControl
          label="Screen"
          options={sizes}
          value={size}
          onValueChange={(next) => setPicked(next as FrameSize)}
          bounce={0}
          className={cn(switchClass, "max-sm:[&_label]:px-3")}
        />
        <a
          href={getPreviewHref(name, options, { ...state, mode })}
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
            title={`${title} preview`}
            src={`/preview/${name}`}
            className="absolute top-0 left-0 h-[calc(var(--screen,var(--height))*1px)] w-[calc(var(--width)*1px)] origin-top-left scale-[min(1,tan(atan2(100cqw,var(--width)*1px)))] bg-background"
          />
        </div>
      </div>
    </>
  );
}
