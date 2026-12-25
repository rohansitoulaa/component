"use client";

import { useRouter } from "next/navigation";
import { lazy, useEffect, type ComponentType } from "react";
import type { TemplatePreviewProps } from "@/registry/define-template";
import { keepSettings, type SiteMessage } from "@/registry/preview";
import { frameStyles } from "./frame-styles";
import type { Mode } from "./mode";

const previews: Record<
  string,
  ComponentType<TemplatePreviewProps>
> = Object.fromEntries(
  Object.entries(
    import.meta.glob<{ default: ComponentType<TemplatePreviewProps> }>(
      "../templates/*/preview.tsx",
    ),
  ).map(([file, load]) => [file.split("/").at(-2), lazy(load)]),
);

function setMode(mode: Mode) {
  document.documentElement.dataset.mode = mode;
}

/** A page of a template. Its links lead to its other pages, and nowhere else. */
export function TemplatePreview({
  name,
  demo,
  path,
  search,
  mode,
  now,
}: {
  name: string;
  demo: string;
  path: string;
  /** What is after the "?" in the address. */
  search: string;
  mode?: Mode;
  /** Stops the clock at this time. */
  now?: string;
}) {
  const base = `/site/${name}`;
  const router = useRouter();

  useEffect(() => {
    if (mode) setMode(mode);
  }, [mode]);

  // The gallery's list of pages follows a link that is used in here.
  useEffect(() => {
    if (window.parent === window) return;
    const message: SiteMessage = { type: "magpie:path", path, demo };
    window.parent.postMessage(message, window.location.origin);
  }, [path, demo]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const go = (href: string) =>
      router.push(keepSettings(href, window.location.search));

    window.addEventListener(
      "message",
      ({ origin, source, data }: MessageEvent<SiteMessage>) => {
        if (origin !== window.location.origin) return;
        if (source !== window.parent) return;
        if (data?.type === "magpie:go") {
          const at = data.path === "/" ? base : base + data.path;
          go(`${at}?demo=${data.demo}`);
        }
        if (data?.type === "magpie:mode") setMode(data.mode);
      },
      { signal },
    );

    // Caught on the way down, before the router's own link can act on it.
    function follow(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const href = event.target.closest("a[href]")?.getAttribute("href") ?? "";
      if (href === "" || href.startsWith("#")) return;
      const { pathname } = new URL(href, window.location.origin);
      const isInside = pathname === base || pathname.startsWith(`${base}/`);
      if (isInside && event.type === "click") {
        const { ctrlKey, metaKey, shiftKey } = event;
        if (ctrlKey || metaKey || shiftKey) return;
        event.preventDefault();
        go(href);
      } else if (!isInside) {
        event.preventDefault();
      }
    }
    const options = { signal, capture: true };
    document.addEventListener("click", follow, options);
    document.addEventListener("auxclick", follow, options);
    return () => controller.abort();
  }, [base, router]);

  const Preview = previews[name];
  if (!Preview) throw new Error(`src/templates/${name} has no preview.tsx`);
  return (
    <>
      <style>{frameStyles}</style>
      {/* scripts/previews.mjs waits for this one. */}
      <div data-section className="bg-background text-foreground">
        <Preview
          demo={demo}
          path={path}
          base={base}
          search={search}
          now={now}
        />
      </div>
    </>
  );
}
