"use client";

import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export interface NoticeBarProps extends Omit<
  ComponentProps<"section">,
  "title"
> {
  /** One line. New words show again to people who closed the old ones. */
  children: ReactNode;
  /** Where to read more or act on it. */
  link?: { label: ReactNode; href: string };
  /** Off for a line that has to stay. */
  closable?: boolean;
  /** What is remembered instead of the words. Needed when a component of your own
      draws them, such as `<Sale />`: they can't be read then. Change it to show
      the bar again. */
  version?: string;
  /** What the browser remembers it under. Two bars on a site need two names. */
  storageKey?: string;
  tone?: "dark" | "muted" | "primary";
  /** What screen readers call the bar. */
  label?: string;
  closeLabel?: string;
  /** For a site with a content security policy. */
  nonce?: string;
  onClose?: () => void;
  /** What renders the link, such as `Link` from next/link. */
  linkComponent?: ElementType;
}

const tones = {
  // The class is for projects that set the mode with one.
  dark: "dark bg-background text-foreground [color-scheme:dark]",
  muted: "bg-muted text-foreground",
  primary: "bg-primary text-primary-foreground",
};

/** How long it takes to fold away, in milliseconds. */
const leaveTime = 200;

export function NoticeBar({
  children,
  link,
  closable = true,
  version,
  storageKey = "notice-bar",
  tone = "dark",
  label = "Notice",
  closeLabel = "Close",
  nonce,
  onClose,
  linkComponent: Link = "a",
  className,
  ...props
}: NoticeBarProps) {
  const text = version ?? getText(children).trim();
  /** Without words there is nothing to know this notice by. It is closed until
      the page is loaded again, and later ones aren't hidden with it. */
  const isUnknown = closable && text === "";
  const [closedOnce, setClosedOnce] = useState(false);
  const closedText = useSyncExternalStore(
    useCallback((listen) => subscribe(storageKey, listen), [storageKey]),
    () => read(storageKey),
    () => null,
  );
  /** True on the server and while its page wakes up, so the script is never made in the browser. */
  const isFromServer = useSyncExternalStore(
    noChanges,
    () => false,
    () => true,
  );
  /** The words that are folding away. */
  const [leaving, setLeaving] = useState<string>();
  const isClosed = closable && (isUnknown ? closedOnce : closedText === text);
  const isLeaving = isClosed && leaving === text;

  useEffect(() => {
    if (isUnknown && process.env.NODE_ENV !== "production") {
      console.warn(
        "NoticeBar can't read its words, so it can't remember that they were closed. Give it a `version`, and a new one when the words change.",
      );
    }
  }, [isUnknown]);
  if (isClosed && !isLeaving) return null;

  function close(element: HTMLElement, byKey: boolean) {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    getNeighbour(element)?.focus({ preventScroll: true });
    if (!byKey && !calm) {
      setLeaving(text);
      setTimeout(() => setLeaving(undefined), leaveTime);
    }
    if (isUnknown) setClosedOnce(true);
    else write(storageKey, text);
    onClose?.();
  }

  return (
    <section
      // New words are a new bar.
      key={text}
      {...props}
      aria-label={label}
      inert={isLeaving}
      // The script below may have hidden it already.
      suppressHydrationWarning
      className={cn(
        "grid transition-[grid-template-rows] duration-200 ease-(--ease)",
        isLeaving ? "grid-rows-[0fr]" : "grid-rows-[1fr]",
        tones[tone],
        className,
      )}
    >
      {closable && !isUnknown && isFromServer && (
        <script
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: getScript(storageKey, text) }}
        />
      )}
      <div className="min-h-0 overflow-hidden px-4 md:px-8 xl:px-20">
        <div className="mx-auto flex w-full max-w-7xl items-center gap-2">
          <p className="min-w-0 grow py-3 text-sm text-pretty wrap-anywhere">
            {children}
            {link && (
              <>
                {" "}
                <Link
                  href={link.href}
                  className="relative rounded-sm font-medium underline decoration-1 underline-offset-4 before:absolute before:-inset-x-2 before:-inset-y-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                >
                  {link.label}
                </Link>
              </>
            )}
          </p>
          {closable && (
            <button
              type="button"
              aria-label={closeLabel}
              onClick={(event) =>
                close(
                  event.currentTarget.closest("section") as HTMLElement,
                  // A key makes a click without a count.
                  event.detail === 0,
                )
              }
              className="-mr-3 grid size-11 shrink-0 cursor-pointer touch-manipulation place-items-center self-start rounded-lg transition-[background-color,scale] duration-(--duration) ease-(--ease) hover:bg-current/10 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current motion-safe:active:scale-[0.97] noscript:hidden"
            >
              <svg
                aria-hidden
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                className="size-5"
              >
                <path d="m5.5 5.5 9 9M14.5 5.5l-9 9" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/** Hides a closed bar before the page is painted, so nothing jumps. */
function getScript(key: string, text: string) {
  const [name, words] = [key, text].map((value) =>
    JSON.stringify(value).replaceAll("<", "\\u003c"),
  );
  return `try{if(localStorage.getItem(${name})===${words})document.currentScript.parentElement.hidden=true}catch{}`;
}

const noChanges = () => () => {};

/** For browsers that don't let the page keep anything. */
const memory = new Map<string, string>();
const listeners = new Set<() => void>();

function read(key: string) {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function write(key: string, text: string) {
  try {
    localStorage.setItem(key, text);
  } catch {
    memory.set(key, text);
  }
  for (const listen of listeners) listen();
}

function subscribe(key: string, listen: () => void) {
  // From another tab. Without a key, everything was cleared.
  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) listen();
  }
  listeners.add(listen);
  addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listen);
    removeEventListener("storage", onStorage);
  };
}

function getText(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) =>
      isValidElement<{ children?: ReactNode }>(child)
        ? getText(child.props.children)
        : String(child),
    )
    .join("");
}

/** What comes after the bar on the page, for the focus when it goes. */
function getNeighbour(element: Element) {
  const all = [
    ...document.querySelectorAll<HTMLElement>(
      "a[href], button, input, select, textarea, summary, [tabindex]",
    ),
  ].filter(
    (each) =>
      each.tabIndex >= 0 &&
      !each.matches(":disabled, [inert] *") &&
      !element.contains(each) &&
      each.checkVisibility({ visibilityProperty: true }),
  );
  const isAfter = (each: Element) =>
    element.compareDocumentPosition(each) & Node.DOCUMENT_POSITION_FOLLOWING;
  return all.find(isAfter) ?? all.at(-1);
}
