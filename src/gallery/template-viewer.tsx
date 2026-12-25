"use client";

import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { Select } from "@/library/select/select";
import type { FrameSize } from "@/registry/pictures";
import type { SiteMessage } from "@/registry/preview";
import { ScreenFrame, useFirstSize } from "./screen-frame";
import { useMode } from "./use-mode";

/** A template as a site to use, at the width of a phone, a tablet or a computer. */
export function TemplateViewer({
  name,
  title,
  pages,
}: {
  name: string;
  title: string;
  pages: readonly { path: string; title: string }[];
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const id = useId();
  const mode = useMode();
  const firstSize = useFirstSize();
  const [picked, setPicked] = useState<FrameSize>();
  const [path, setPath] = useState("/");
  /** Picked in the list, until the frame says it is there. */
  const wanted = useRef<string>(null);

  function send(message: SiteMessage) {
    frame.current?.contentWindow?.postMessage(message, window.location.origin);
  }

  const onMessage = useEffectEvent((event: MessageEvent<SiteMessage>) => {
    if (event.origin !== window.location.origin) return;
    if (event.source !== frame.current?.contentWindow) return;
    if (event.data?.type !== "magpie:path") return;
    send({ type: "magpie:mode", mode });
    if (wanted.current !== null && wanted.current !== event.data.path) {
      // It wasn't listening yet when the page was picked.
      send({ type: "magpie:go", path: wanted.current });
      wanted.current = null;
      return;
    }
    wanted.current = null;
    setPath(event.data.path);
  });

  useEffect(() => {
    const listener = (event: MessageEvent) => onMessage(event);
    window.addEventListener("message", listener);
    return () => window.removeEventListener("message", listener);
  }, []);

  const onMode = useEffectEvent(() => send({ type: "magpie:mode", mode }));
  useEffect(() => onMode(), [mode]);

  const isListed = pages.some((page) => page.path === path);

  return (
    <div className="flex flex-col gap-4">
      <ScreenFrame
        id={id}
        frame={frame}
        title={`${title} preview`}
        src={`/site/${name}`}
        fullScreenHref={`/site/${name}${path === "/" ? "" : path}?mode=${mode}`}
        size={picked ?? firstSize}
        onSizeChange={setPicked}
        fillsScreen
      >
        <Select
          aria-label="Page"
          size="sm"
          options={pages.map(({ path, title }) => ({
            value: path,
            label: title,
          }))}
          // Any other address shows this one.
          value={isListed ? path : "/404"}
          onValueChange={(next) => {
            if (!next || next === path) return;
            wanted.current = next;
            setPath(next);
            send({ type: "magpie:go", path: next });
          }}
          className="w-full sm:mr-auto sm:w-72"
        />
      </ScreenFrame>
    </div>
  );
}
