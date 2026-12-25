"use client";

import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { SegmentedControl } from "@/library/segmented-control/segmented-control";
import { Select } from "@/library/select/select";
import type { FrameSize } from "@/registry/pictures";
import type { TemplateState } from "@/registry/define-template";
import {
  getSiteHref,
  type SiteMessage,
  type SitePlace,
} from "@/registry/preview";
import { ScreenFrame, useFirstSize } from "./screen-frame";
import { switchClass } from "./styles";
import { useMode } from "./use-mode";

type Demo = {
  name: string;
  title: string;
  pages: readonly { path: string; title: string }[];
};

/** The page of the other business that this one is like. */
function getSamePage(from: Demo, to: Demo, path: string) {
  if (to.pages.some((page) => page.path === path)) return path;
  const index = from.pages.findIndex((page) => page.path === path);
  return to.pages[index]?.path ?? to.pages[0].path;
}

function isSame(a: SitePlace, b: SitePlace) {
  return (
    a.demo === b.demo &&
    a.path === b.path &&
    a.search === b.search &&
    a.state === b.state
  );
}

/** A template as a site to use, at the width of a phone, a tablet or a computer. */
export function TemplateViewer({
  name,
  title,
  demos,
  states = [],
}: {
  name: string;
  title: string;
  demos: Demo[];
  states?: readonly TemplateState[];
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const id = useId();
  const mode = useMode();
  const firstSize = useFirstSize();
  const [picked, setPicked] = useState<FrameSize>();
  const [place, setPlace] = useState<SitePlace>({
    demo: demos[0].name,
    path: demos[0].pages[0].path,
    search: "",
    state: states[0]?.name,
  });
  /** Picked up here, until the frame says it is there. */
  const wanted = useRef<SitePlace>(null);

  function send(message: SiteMessage) {
    frame.current?.contentWindow?.postMessage(message, window.location.origin);
  }

  function go(change: Partial<SitePlace>) {
    const next = { ...place, ...change };
    if (isSame(next, place)) return;
    wanted.current = next;
    setPlace(next);
    send({ type: "magpie:go", ...next });
  }

  const onMessage = useEffectEvent((event: MessageEvent<SiteMessage>) => {
    if (event.origin !== window.location.origin) return;
    if (event.source !== frame.current?.contentWindow) return;
    if (event.data?.type !== "magpie:path") return;
    const { path, demo, search, state } = event.data;
    const now = { path, demo, search, state };
    const next = wanted.current;
    wanted.current = null;
    send({ type: "magpie:mode", mode });
    if (next && !isSame(next, now)) {
      // It wasn't listening yet when the page was picked.
      send({ type: "magpie:go", ...next });
      return;
    }
    setPlace(now);
  });

  useEffect(() => {
    const listener = (event: MessageEvent) => onMessage(event);
    window.addEventListener("message", listener);
    return () => window.removeEventListener("message", listener);
  }, []);

  const onMode = useEffectEvent(() => send({ type: "magpie:mode", mode }));
  useEffect(() => onMode(), [mode]);

  const demo = demos.find(({ name }) => name === place.demo) ?? demos[0];
  const isListed = demo.pages.some(({ path }) => path === place.path);
  const search = new URLSearchParams(place.search);
  search.set("demo", demo.name);
  search.set("mode", mode);
  if (place.state) search.set("state", place.state);

  return (
    <div className="flex flex-col gap-4">
      <ScreenFrame
        id={id}
        frame={frame}
        title={`${title} preview`}
        src={getSiteHref(name, demos[0].pages[0].path)}
        fullScreenHref={`${getSiteHref(name, place.path)}?${search}`}
        size={picked ?? firstSize}
        onSizeChange={setPicked}
        fillsScreen
      >
        <div className="flex w-full flex-wrap items-center gap-2 sm:mr-auto sm:w-auto">
          {demos.length > 1 && (
            <SegmentedControl
              label="Business"
              options={demos.map(({ name, title }) => ({
                value: name,
                label: title,
              }))}
              value={demo.name}
              onValueChange={(next) => {
                const other = demos.find(({ name }) => name === next);
                if (!other) return;
                go({
                  demo: other.name,
                  path: getSamePage(demo, other, place.path),
                  search: "",
                });
              }}
              bounce={0}
              className={switchClass}
            />
          )}
          <Select
            aria-label="Page"
            size="sm"
            options={demo.pages.map(({ path, title }) => ({
              value: path,
              label: title,
            }))}
            // Any other address shows this one.
            value={isListed ? place.path : "/404"}
            onValueChange={(path) => path && go({ path, search: "" })}
            className="w-full sm:w-64"
          />
          {states.length > 0 && (
            <Select
              aria-label="State"
              size="sm"
              options={states.map(({ name, title }) => ({
                value: name,
                label: title,
              }))}
              value={place.state ?? null}
              onValueChange={(state) => state && go({ state })}
              className="w-full sm:w-52"
            />
          )}
        </div>
      </ScreenFrame>
    </div>
  );
}
