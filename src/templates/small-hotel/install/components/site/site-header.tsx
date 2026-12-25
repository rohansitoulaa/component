"use client";

import { useSyncExternalStore, type ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { HeaderFullscreen } from "@/library/header-fullscreen/header-fullscreen";

const wide = "(min-width: 64rem)";

function subscribe(onChange: () => void) {
  const controller = new AbortController();
  const options = { signal: controller.signal, passive: true };
  addEventListener("scroll", onChange, options);
  matchMedia(wide).addEventListener("change", onChange, options);
  return () => controller.abort();
}

function getPlace() {
  if (!matchMedia(wide).matches) return "phone";
  return scrollY > 8 ? "scrolled" : "top";
}

/**
 * The header, which stays in view on a wide screen. Over a photo it has no
 * ground until the page moves under it.
 */
export function SiteHeader({
  overPhoto,
  ...props
}: Omit<ComponentProps<typeof HeaderFullscreen>, "barTone" | "className"> & {
  /** The page starts with a dark photo, and the header lies on it. */
  overPhoto: boolean;
}) {
  // Without scripts it stays at the top of the page.
  const place = useSyncExternalStore(subscribe, getPlace, () => "phone");
  const onPage = !overPhoto || place === "scrolled";

  return (
    <HeaderFullscreen
      {...props}
      barTone={onPage ? "light" : "dark"}
      className={cn(
        "transition-[background-color,box-shadow] duration-(--duration) ease-(--ease) motion-reduce:duration-150",
        // In the mode of the page.
        onPage && "bg-background [color-scheme:inherit]",
        !overPhoto ? "relative lg:sticky" : place !== "phone" && "fixed",
        place === "scrolled" && "shadow-[0_1px_0_var(--border)]",
      )}
    />
  );
}
