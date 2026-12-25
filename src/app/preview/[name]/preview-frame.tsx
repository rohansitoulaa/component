"use client";

import { useEffect, useRef, useState } from "react";
import { Demo } from "@/gallery/demo";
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
}: {
  name: string;
  options: Options;
  initial: PreviewState;
}) {
  const [{ values, tokens, mode }, setState] = useState(initial);
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    window.addEventListener(
      "message",
      (event) => {
        if (event.origin !== window.location.origin) return;
        if (event.source !== window.parent) return;
        const change = readChange(options, event.data);
        if (change) setState(change);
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
    const framed = window.parent !== window;
    document.documentElement.toggleAttribute("data-framed", framed);
    report({ type: "magpie:ready" });
    return () => controller.abort();
  }, [options]);

  useEffect(() => {
    const box = content.current;
    if (!box) return;
    let last = -1;
    const observer = new ResizeObserver(() => {
      const height = Math.ceil(box.getBoundingClientRect().height);
      if (height === last) return;
      last = height;
      report({ type: "magpie:height", height });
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
      <div ref={content} className="flow-root bg-background text-foreground">
        <Demo name={name} values={{ ...getDefaults(options), ...values }} />
      </div>
    </>
  );
}
