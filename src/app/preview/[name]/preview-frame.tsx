"use client";

import { useEffect, useRef, useState } from "react";
import { Demo } from "@/gallery/demo";
import { cn } from "@/lib/utils";
import { getDefaults, type Options } from "@/registry/define";
import {
  getTokenCss,
  readChange,
  type PreviewReport,
  type PreviewState,
} from "@/registry/preview";

/* The gallery keeps room for a scrollbar on every page. Here it would make a
   375 pixel phone 360 wide, so in a frame there is none to see. */
const styles = `
html { scrollbar-gutter: auto; }
html[data-framed] { scrollbar-width: none; }
/* The button of the dev server, which the gallery already has. */
html[data-framed] nextjs-portal { display: none; }
`;

function report(message: PreviewReport) {
  if (window.parent !== window) {
    window.parent.postMessage(message, window.location.origin);
  }
}

/** Keeps a click in the preview. Links within the section still scroll. */
function holdLink(event: MouseEvent) {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest("a[href]");
  if (!link) return;
  event.preventDefault();
  const href = link.getAttribute("href") ?? "";
  if (event.type !== "click" || !/^#./.test(href)) return;
  document.getElementById(decodeURIComponent(href.slice(1)))?.scrollIntoView();
}

export function PreviewFrame({
  name,
  options,
  initial,
  fillsScreen,
}: {
  name: string;
  options: Options;
  initial: PreviewState;
  fillsScreen: boolean;
}) {
  const [{ values, tokens, mode }, setState] = useState(initial);
  const content = useRef<HTMLDivElement>(null);
  const height = useRef(-1);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    window.addEventListener(
      "message",
      (event) => {
        if (event.origin !== window.location.origin) return;
        if (event.source !== window.parent) return;
        const change = readChange(options, event.data);
        if (!change) return;
        setState(change);
        // The gallery may have started listening after the last report.
        report({ type: "magpie:height", height: height.current });
      },
      { signal },
    );
    // Caught on the way down, before a router's own link can act on it.
    for (const type of ["click", "auxclick"] as const) {
      document.addEventListener(type, holdLink, { signal, capture: true });
    }
    document.addEventListener("submit", (event) => event.preventDefault(), {
      signal,
    });
    report({ type: "magpie:ready" });
    return () => controller.abort();
  }, [options]);

  useEffect(() => {
    const box = content.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      const next = Math.ceil(box.getBoundingClientRect().height);
      if (next === height.current) return;
      height.current = next;
      report({ type: "magpie:height", height: next });
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (mode) document.documentElement.dataset.mode = mode;
  }, [mode]);

  return (
    <>
      <style>{styles + getTokenCss(tokens)}</style>
      {/* scripts/previews.mjs measures this one. */}
      <div
        ref={content}
        data-section
        className={cn(
          "flow-root bg-background text-foreground",
          // What opens over the page needs all of the screen.
          fillsScreen && "has-[[aria-haspopup=dialog]]:min-h-svh",
        )}
      >
        <Demo name={name} values={{ ...getDefaults(options), ...values }} />
      </div>
    </>
  );
}
