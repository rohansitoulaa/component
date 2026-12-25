"use client";

import { useRouter } from "next/navigation";
import { lazy, useEffect, type ComponentType } from "react";

const previews: Record<
  string,
  ComponentType<{ path: string; base: string }>
> = Object.fromEntries(
  Object.entries(
    import.meta.glob<{
      default: ComponentType<{ path: string; base: string }>;
    }>("../templates/*/preview.tsx"),
  ).map(([file, load]) => [file.split("/").at(-2), lazy(load)]),
);

/** A page of a template. Its links lead to its other pages, and nowhere else. */
export function TemplatePreview({
  name,
  path,
  mode,
}: {
  name: string;
  path: string;
  mode?: "light" | "dark";
}) {
  const base = `/site/${name}`;
  const router = useRouter();

  useEffect(() => {
    if (mode) document.documentElement.dataset.mode = mode;
  }, [mode]);

  useEffect(() => {
    // Caught on the way down, before the router's own link can act on it.
    function follow(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const href = event.target.closest("a[href]")?.getAttribute("href") ?? "";
      if (href === "" || href.startsWith("#")) return;
      const isInside = href === base || href.startsWith(`${base}/`);
      // The settings in the address go along to the next page.
      if (isInside && event.type === "click") {
        const { ctrlKey, metaKey, shiftKey } = event;
        if (ctrlKey || metaKey || shiftKey) return;
        event.preventDefault();
        router.push(href + window.location.search);
      } else if (!isInside) {
        event.preventDefault();
      }
    }
    const controller = new AbortController();
    const options = { signal: controller.signal, capture: true };
    document.addEventListener("click", follow, options);
    document.addEventListener("auxclick", follow, options);
    return () => controller.abort();
  }, [base, router]);

  const Preview = previews[name];
  if (!Preview) throw new Error(`src/templates/${name} has no preview.tsx`);
  return <Preview path={path} base={base} />;
}
