"use client";

import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Drawer } from "@/library/drawer/drawer";

export type BottomBarItem = {
  label: string;
  href: string;
  /** A small decorative icon. */
  icon: ReactNode;
  /** How many wait there. 0 shows nothing. */
  count?: number;
  /** What screen readers hear after the count, such as "not read". */
  countLabel?: string;
  /** The page that is open. */
  current?: boolean;
  /** The one thing people come to do, such as writing something. Its icon is filled. */
  isAction?: boolean;
};

export interface BottomBarProps extends ComponentProps<"nav"> {
  /** In the order they stand there. Two to five, and four when there are `moreItems`. */
  items: readonly BottomBarItem[];
  /** The other pages. They open from the last place, "More". */
  moreItems?: readonly BottomBarItem[];
  /** On that last place. */
  moreLabel?: string;
  /** Over the pages that open from it. */
  moreTitle?: string;
  /** What screen readers call the pages. */
  navLabel?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

/** While somebody types there is a keyboard, and a bar on it takes the last bit
    of the page. It comes back a little later, so that it isn't suddenly under a
    finger that was on its way to a button. */
const whileTyping =
  "transition-[visibility] duration-0 delay-200 [html:has(:is(textarea,select,[contenteditable],input:not([type=checkbox],[type=radio],[type=range],[type=button],[type=submit])):focus)_&]:invisible [html:has(:is(textarea,select,[contenteditable],input:not([type=checkbox],[type=radio],[type=range],[type=button],[type=submit])):focus)_&]:delay-0";

const place =
  "flex h-16 w-full min-w-0 cursor-pointer touch-manipulation flex-col items-center gap-0.5 rounded-lg px-0.5 pt-2 text-center text-xs/[0.875rem] select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:bg-foreground/5 motion-safe:active:scale-[0.97] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

export function BottomBar({
  items,
  moreItems = [],
  moreLabel = "More",
  moreTitle = moreLabel,
  navLabel = "Main",
  linkComponent: Link = "a",
  className,
  ...props
}: BottomBarProps) {
  const isElsewhere = moreItems.some(({ current }) => current);
  return (
    <>
      {/* Keeps the end of the page above the bar. */}
      <div
        aria-hidden
        className="h-[calc(4rem+env(safe-area-inset-bottom))] md:hidden"
      />
      <nav
        {...props}
        aria-label={navLabel}
        className={cn(
          "fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background pr-[max(0.25rem,env(safe-area-inset-right))] pb-[env(safe-area-inset-bottom)] pl-[max(0.25rem,env(safe-area-inset-left))] text-foreground md:hidden",
          whileTyping,
          className,
        )}
      >
        <ul className="mx-auto flex max-w-lg">
          {items.map((item) => (
            <li key={item.href} className="min-w-0 flex-1">
              <Link
                href={item.href}
                aria-current={item.current ? "page" : undefined}
                className={cn(
                  place,
                  item.current || item.isAction
                    ? "text-foreground"
                    : "text-muted-foreground",
                  item.current ? "font-semibold" : "font-medium",
                )}
              >
                <Picture {...item} />
                <span className="line-clamp-2 w-full wrap-anywhere">
                  {item.label}
                </span>
                {/* The number is on the icon, and only its words are said here. */}
                {item.count ? (
                  <span className="sr-only">
                    {item.count} {item.countLabel}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
          {moreItems.length > 0 && (
            <li className="min-w-0 flex-1">
              <Drawer
                side="bottom"
                title={moreTitle}
                trigger={
                  <button
                    type="button"
                    className={cn(
                      place,
                      isElsewhere
                        ? "font-semibold text-foreground"
                        : "font-medium text-muted-foreground",
                    )}
                  >
                    <Picture
                      icon={
                        <svg viewBox="0 0 20 20" fill="currentColor">
                          <path d="M4.5 11.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm5.5 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm5.5 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
                        </svg>
                      }
                    />
                    {moreLabel}
                  </button>
                }
              >
                <ul className="-mx-3 grid gap-0.5">
                  {moreItems.map((item) => (
                    <li key={item.href}>
                      <MoreLink {...item} link={Link} />
                    </li>
                  ))}
                </ul>
              </Drawer>
            </li>
          )}
        </ul>
      </nav>
    </>
  );
}

const inShort = (count: number) => (count > 99 ? "99+" : count);

function Picture({
  icon,
  count,
  isAction,
}: Pick<BottomBarItem, "icon" | "count" | "isAction">) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid h-6 shrink-0 place-items-center",
        isAction
          ? "w-9 rounded-md bg-primary text-primary-foreground [&_svg]:size-5"
          : "w-6 [&_svg]:size-5.5",
      )}
    >
      {icon}
      {count ? (
        <span className="absolute start-4 -top-1 min-w-4 rounded-full bg-primary px-1 text-center text-xs/4 font-semibold text-primary-foreground tabular-nums ring-2 ring-background">
          {inShort(count)}
        </span>
      ) : null}
    </span>
  );
}

function MoreLink({
  link: Link,
  label,
  href,
  icon,
  count,
  countLabel,
  current,
}: BottomBarItem & { link: ElementType }) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      data-close=""
      className={cn(
        "flex min-h-12 touch-manipulation items-center gap-3 rounded-lg px-3 py-2 select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-accent",
        current
          ? "bg-accent font-semibold text-accent-foreground"
          : "font-medium",
      )}
    >
      <span aria-hidden className="shrink-0 [&_svg]:size-5">
        {icon}
      </span>
      <span className="min-w-0 grow wrap-anywhere">{label}</span>
      {count ? (
        <span className="shrink-0 font-semibold tabular-nums">
          {inShort(count)}
          <span className="sr-only"> {countLabel}</span>
        </span>
      ) : null}
    </Link>
  );
}
