"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const shapes = {
  portrait: "[--photo:125cqw]",
  square: "[--photo:100cqw]",
};

export type Contact = {
  /** What it is, such as Phone. */
  label: string;
  /** The number, address or name people read. */
  value: string;
  /** Where a press leads, such as `tel:` or `mailto:`. */
  href?: string;
  /** Adds a button that copies the value. */
  copy?: boolean;
};

function CopyButton({
  value,
  copyLabel,
  copiedLabel,
  failedLabel,
}: {
  value: string;
  copyLabel: string;
  copiedLabel: string;
  failedLabel: string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const latest = useRef(0);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    const request = ++latest.current;
    let next: typeof state = "copied";
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      next = "failed";
    }
    if (request !== latest.current) return;
    setState(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  }

  return (
    <>
      <button
        type="button"
        aria-label={`${copyLabel}: ${value}`}
        onClick={copy}
        className="relative -me-3 grid size-11 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-lg text-muted-foreground transition-[background-color,color,scale] duration-(--duration) ease-(--ease) select-none hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.96] motion-reduce:transition-[background-color,color] motion-reduce:duration-150"
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5 *:transition-opacity *:duration-(--duration) *:ease-(--ease) motion-reduce:*:duration-150"
        >
          <path
            d="M9 9h11v11H9zM15 5V4H4v11h1"
            className={cn(state !== "idle" && "opacity-0")}
          />
          <path
            d="m5 12.5 4.5 4.5L19 7.5"
            className={cn(state !== "copied" && "opacity-0")}
          />
          <path
            d="M12 6v7.5M12 17.5v.01"
            className={cn(state !== "failed" && "opacity-0")}
          />
        </svg>
      </button>
      <span role="status" className="sr-only">
        {state === "copied" && copiedLabel}
        {state === "failed" && failedLabel}
      </span>
    </>
  );
}

export interface TeamCardProps extends Omit<
  ComponentProps<"article">,
  "children"
> {
  /** The person's name. */
  name: string;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** What they do. */
  jobTitle?: ReactNode;
  /** Their picture, such as an `<img>`. Without one, their initials show. */
  photo?: ReactNode;
  /** The ways to reach them. Without any, there is no button. */
  contacts?: readonly Contact[];
  /** A line below the contacts, such as when they answer. */
  note?: ReactNode;
  /** Open or shut, when the parent keeps the state. */
  open?: boolean;
  /** The starting state, when the card keeps its own. */
  defaultOpen?: boolean;
  /** Called with the new state. */
  onOpenChange?: (open: boolean) => void;
  /** The shape of the photo. */
  shape?: "portrait" | "square";
  /** The button while shut. */
  openLabel?: string;
  /** The button while open. */
  closeLabel?: string;
  /** Names the copy buttons for screen readers. The value follows it. */
  copyLabel?: string;
  /** Read out after copying. */
  copiedLabel?: string;
  /** Read out when copying is not allowed. */
  failedLabel?: string;
}

export function TeamCard({
  name,
  headingLevel = 3,
  jobTitle,
  photo,
  contacts = [],
  note,
  open,
  defaultOpen = false,
  onOpenChange,
  shape = "portrait",
  openLabel = "Contact",
  closeLabel = "Close",
  copyLabel = "Copy",
  copiedLabel = "Copied",
  failedLabel = "Could not copy",
  className,
  onKeyDown,
  ...props
}: TeamCardProps) {
  const Heading = `h${headingLevel}` as const;
  const panelId = useId();
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const [height, setHeight] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const hasContacts = contacts.length > 0;
  const shown = hasContacts && (open ?? ownOpen);
  const words = name.trim().split(/\s+/);
  const initials = [words[0], words.length > 1 ? words.at(-1)! : ""]
    .map((word) => [...word][0] ?? "")
    .join("")
    .toLocaleUpperCase();

  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, [hasContacts]);

  function change(next: boolean) {
    setOwnOpen(next);
    onOpenChange?.(next);
  }

  return (
    <article
      {...props}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key !== "Escape" || !shown || event.defaultPrevented) return;
        event.stopPropagation();
        toggle.current?.focus();
        change(false);
      }}
      className={cn(
        "@container w-full min-w-0 rounded-2xl border border-border bg-card text-card-foreground shadow-base",
        className,
      )}
    >
      <div
        className={cn(
          "group/team relative overflow-clip rounded-[calc(var(--radius)*1.8-1px)]",
          shapes[shape],
        )}
      >
        <div
          data-failed={photo ? undefined : ""}
          ref={(box) => {
            // It may have failed before React was listening.
            const image = box?.querySelector("img");
            if (box && image?.complete && image.naturalWidth === 0) {
              box.dataset.failed = "";
            }
          }}
          onErrorCapture={(event) => {
            event.currentTarget.dataset.failed = "";
          }}
          onLoadCapture={(event) => {
            if (event.target instanceof HTMLImageElement) {
              delete event.currentTarget.dataset.failed;
            }
          }}
          className="group/photo relative grid h-(--photo) place-items-center bg-muted data-failed:[&_img]:opacity-0 [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover"
        >
          {photo}
          <span
            aria-hidden
            className="hidden text-6xl font-semibold text-muted-foreground group-data-failed/photo:block"
          >
            {initials}
          </span>
        </div>

        {/* The plate lifts by the height of what hangs below it. */}
        <div
          style={{ translate: `0 ${shown ? -height : 0}px` }}
          className="relative bg-card transition-[translate] duration-[calc(var(--duration)*2)] ease-[cubic-bezier(0.32,0.72,0,1)] group-has-focus-visible/team:transition-none motion-reduce:transition-none"
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3 p-5">
            <div className="flex min-w-0 grow basis-36 flex-col gap-0.5">
              <Heading className="text-xl font-semibold text-balance wrap-anywhere">
                {name}
              </Heading>
              {jobTitle && (
                <p className="text-pretty wrap-anywhere text-muted-foreground">
                  {jobTitle}
                </p>
              )}
            </div>
            {hasContacts && (
              <button
                ref={toggle}
                type="button"
                aria-expanded={shown}
                aria-controls={panelId}
                aria-label={`${shown ? closeLabel : openLabel}, ${name}`}
                onClick={(event) => {
                  // The second press of a double click would shut it again.
                  if (event.detail < 2) change(!shown);
                }}
                className="grid min-h-11 cursor-pointer touch-manipulation place-items-center rounded-lg border border-input bg-card px-4 font-semibold whitespace-nowrap transition-[background-color,color,scale] duration-(--duration) ease-(--ease) select-none *:col-start-1 *:row-start-1 hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.98] motion-reduce:transition-[background-color,color] motion-reduce:duration-150"
              >
                <span className={cn(shown && "invisible")}>{openLabel}</span>
                <span className={cn(!shown && "invisible")}>{closeLabel}</span>
              </button>
            )}
          </div>

          {hasContacts && (
            <div
              ref={panel}
              id={panelId}
              inert={!shown}
              // Never taller than the photo, so the name stays in sight.
              className={cn(
                "absolute inset-x-0 top-full max-h-[calc(var(--photo)-1rem)] overflow-y-auto overscroll-contain bg-card pb-3 *:transition-opacity *:duration-150",
                !shown && "motion-reduce:*:opacity-0",
              )}
            >
              <ul className="mx-5 border-t border-border pt-2">
                {contacts.map(({ label, value, href, copy }, index) => (
                  <li
                    key={index}
                    className="relative flex min-h-14 items-center gap-2"
                  >
                    <div className="flex min-w-0 grow flex-col">
                      <span className="text-sm wrap-anywhere text-muted-foreground">
                        {label}
                      </span>
                      {href ? (
                        <a
                          href={href}
                          className="rounded-sm font-medium wrap-anywhere underline decoration-transparent underline-offset-4 transition-colors duration-(--duration) ease-(--ease) before:absolute before:inset-0 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:duration-150"
                        >
                          {value}
                        </a>
                      ) : (
                        <span className="font-medium wrap-anywhere">
                          {value}
                        </span>
                      )}
                    </div>
                    {copy && (
                      <CopyButton
                        value={value}
                        copyLabel={copyLabel}
                        copiedLabel={copiedLabel}
                        failedLabel={failedLabel}
                      />
                    )}
                  </li>
                ))}
              </ul>
              {note && (
                <p className="mx-5 pt-1 pb-2 text-sm text-pretty wrap-anywhere text-muted-foreground">
                  {note}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
