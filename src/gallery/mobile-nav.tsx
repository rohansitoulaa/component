"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { Sidebar, type NavProps } from "./sidebar";
import { focusRing } from "./styles";

const iconButton = cn(
  "inline-flex size-10 pointer-coarse:size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted",
  focusRing,
);

function Icon({ d }: { d: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="size-5">
      <path
        d={d}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** The sidebar on small screens. The native dialog handles focus and Escape. */
export function MobileNav(props: NavProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const close = () => dialog.current?.close();

  /** Closes slowly enough to show the ripple in the row that was tapped. */
  function leave() {
    if (dialog.current) dialog.current.dataset.leaving = "";
    close();
  }

  function open() {
    delete dialog.current?.dataset.leaving;
    dialog.current?.showModal();
    dialog.current
      ?.querySelector("[aria-current=page]")
      ?.scrollIntoView({ block: "nearest" });
  }

  // The browser's Back button changes the page without a click in here.
  useEffect(() => dialog.current?.close(), [pathname]);

  // From this width the sidebar is on the page and the menu button is gone,
  // so focus goes to the content.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 48rem)");
    function onChange() {
      if (!wide.matches || !dialog.current?.open) return;
      dialog.current.close();
      document.getElementById("content")?.focus({ preventScroll: true });
    }
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={open}
        className={cn(iconButton, "md:hidden")}
      >
        <Icon d="M3 6h14M3 10h14M3 14h14" />
      </button>
      <dialog
        ref={dialog}
        data-menu
        aria-label="Menu"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="h-dvh max-h-none w-80 max-w-[85vw] scroll-py-24 overflow-y-auto overscroll-contain border-r border-border bg-sidebar text-foreground opacity-0 transition-[opacity,display,overlay] transition-discrete duration-150 ease-out data-leaving:duration-200 [scrollbar-width:thin] not-open:pointer-events-none open:opacity-100 open:duration-0 motion-reduce:transition-none backdrop:bg-background/80 backdrop:opacity-0 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-150 backdrop:ease-out data-leaving:backdrop:duration-200 open:backdrop:opacity-100 open:backdrop:duration-0 motion-reduce:backdrop:transition-none"
      >
        <div className="flex flex-col p-4 pt-0">
          <div className="sticky top-0 z-10 flex items-center justify-between gap-2 bg-sidebar pt-6 pb-4">
            <Logo onNavigate={leave} />
            <button
              type="button"
              aria-label="Close menu"
              onClick={close}
              className={iconButton}
            >
              <Icon d="m5 5 10 10M15 5 5 15" />
            </button>
          </div>
          <Sidebar {...props} onNavigate={leave} />
        </div>
      </dialog>
    </>
  );
}
