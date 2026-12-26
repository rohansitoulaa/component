"use client";

import { useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "@/library/confirm-dialog/confirm-dialog";
import { texts } from "../../lib/texts";
import type { Go } from "./app-context";

/**
 * Asks before somebody leaves with words that aren't saved: by a link, with
 * Back, or by closing the tab. Put what it gives back on the page.
 */
export function useLeaveGuard(
  isDirty: boolean,
  go: Go,
  /** Stops what still waits to be sent: they said that it may go. */
  onLeave?: () => void,
) {
  /** Where they wanted to go. */
  const [wanted, setWanted] = useState<string | "back">();
  /** There is an extra entry in the history, so that Back stays here first. */
  const hasEntry = useRef(false);
  const isLeaving = useRef(false);

  useEffect(() => {
    if (!isDirty) return;
    if (!hasEntry.current) {
      history.pushState(history.state, "");
      hasEntry.current = true;
    }
    const controller = new AbortController();
    const { signal } = controller;
    window.addEventListener(
      "beforeunload",
      (event) => {
        if (!isLeaving.current) event.preventDefault();
      },
      { signal },
    );
    // On the way down, before the router's own links hear of it.
    window.addEventListener(
      "click",
      (event) => {
        const { ctrlKey, metaKey, shiftKey, target } = event;
        if (isLeaving.current || ctrlKey || metaKey || shiftKey) return;
        const link = target instanceof Element && target.closest("a[href]");
        if (!link || link.getAttribute("target") === "_blank") return;
        const href = link.getAttribute("href") ?? "";
        // A phone number or a place on this page doesn't take the words away.
        if (!href.startsWith("/")) return;
        // The router leaves such a click alone, and an open menu still closes.
        event.preventDefault();
        setWanted(href);
      },
      { signal, capture: true },
    );
    return () => controller.abort();
  }, [isDirty]);

  useEffect(() => {
    const { pathname } = window.location;
    function onPopState() {
      if (!hasEntry.current || isLeaving.current) return;
      if (window.location.pathname !== pathname) return;
      hasEntry.current = false;
      if (isDirty) setWanted("back");
      // Nothing is left to lose, so the one press goes all the way.
      else history.back();
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [isDirty]);

  return (
    <ConfirmDialog
      open={wanted !== undefined}
      onOpenChange={(open) => {
        if (open || isLeaving.current) return;
        if (wanted === "back") {
          history.pushState(history.state, "");
          hasEntry.current = true;
        }
        setWanted(undefined);
      }}
      title={texts.leave.title}
      description={texts.leave.detail}
      confirmLabel={texts.leave.yes}
      cancelLabel={texts.leave.no}
      onConfirm={() => {
        isLeaving.current = true;
        onLeave?.();
        if (wanted === "back") history.back();
        // In the place of the extra entry, so Back works as before.
        else if (wanted) go(wanted, { replace: hasEntry.current });
      }}
    />
  );
}
