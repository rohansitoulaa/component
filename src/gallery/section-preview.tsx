"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import type { Options } from "@/registry/define";
import type { FrameSize, Heights } from "@/registry/pictures";
import {
  getPreviewHref,
  type PreviewChange,
  type PreviewReport,
  type PreviewState,
} from "@/registry/preview";
import { frames, ScreenFrame, useFirstSize } from "./screen-frame";
import { useMode } from "./use-mode";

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
    <ScreenFrame
      id={id}
      frame={frame}
      stage={stage}
      title={`${title} preview`}
      src={`/preview/${name}`}
      fullScreenHref={getPreviewHref(name, options, { ...state, mode })}
      size={size}
      onSizeChange={setPicked}
      fillsScreen={fillsScreen}
      opensIn={opensIn}
      heights={heights}
      height={height}
    />
  );
}
