"use client";

import {
  useRef,
  useState,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";
import { Avatar } from "@/library/avatar/avatar";
import { Badge, type BadgeProps } from "@/library/badge/badge";
import { Button } from "@/library/button/button";
import { IconButton } from "@/library/icon-button/icon-button";
import { Menu, type MenuProps } from "@/library/menu/menu";

type State = { label: string; tone?: BadgeProps["tone"] };

export type ProfileMemberDetail = {
  /** Such as "Phone". */
  label: string;
  value: ReactNode;
  /** Makes the value a link, such as `tel:` or `mailto:`. */
  href?: string;
};

export type ProfileMemberWork = {
  title: string;
  href?: string;
  /** What is happening with it. */
  detail?: ReactNode;
  state?: State;
};

export type ProfileMemberActivity = {
  /** As people read it, such as "Yesterday, 23:52". */
  time: string;
  /** The same for machines, such as "2027-06-13T23:52". */
  dateTime?: string;
  /** What they did. */
  text: ReactNode;
  /** The words they wrote, if any. */
  quote?: ReactNode;
  href?: string;
};

export interface ProfileMemberProps extends Omit<
  ComponentProps<"section">,
  "role" | "children"
> {
  name: string;
  /** The heading's level on the page. The parts are one below it. */
  headingLevel?: 1 | 2;
  /** The address of a photo. Without one, the initials show. */
  image?: string;
  /** What they do here. */
  jobTitle: ReactNode;
  /** Whether they are there now. */
  state?: State;
  /** The one thing people come here to do, such as a button to ring them. */
  action?: ReactNode;
  /** The rest of what can be done, behind one button. */
  menuItems?: MenuProps["items"];
  /** What that button is called. */
  menuLabel?: string;
  /** How to reach them, and what else is good to know. */
  details: readonly ProfileMemberDetail[];
  detailsTitle?: ReactNode;
  /** What they are on now. */
  work: readonly ProfileMemberWork[];
  workTitle?: ReactNode;
  /** Said when there is nothing. */
  workEmpty?: ReactNode;
  /** What they did, the latest first. */
  activity: readonly ProfileMemberActivity[];
  activityTitle?: ReactNode;
  /** Said when there is nothing. */
  activityEmpty?: ReactNode;
  /** How many of those show before the button. */
  showFirst?: number;
  /** On the button that shows the rest. */
  moreLabel?: (count: number) => string;
  /** The side of the contact details, where there is room beside the rest. */
  detailsSide?: "left" | "right";
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

const linkClass =
  "relative rounded-sm underline decoration-border underline-offset-4 transition-colors duration-(--duration) ease-(--ease) hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:duration-150 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-3.5";

export function ProfileMember({
  name,
  headingLevel = 1,
  image,
  jobTitle,
  state,
  action,
  menuItems = [],
  menuLabel = "More",
  details,
  detailsTitle = "How to reach them",
  work,
  workTitle = "Working on",
  workEmpty = "Nothing right now.",
  activity,
  activityTitle = "Lately",
  activityEmpty = "Nothing yet.",
  showFirst = 5,
  moreLabel = (count) => `Show ${count} more`,
  detailsSide = "right",
  linkComponent: Link = "a",
  className,
  ...props
}: ProfileMemberProps) {
  const Heading = `h${headingLevel}` as const;
  const PartHeading = `h${headingLevel + 1}` as "h2" | "h3";
  const [showsAll, setShowsAll] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const shown = showsAll ? activity : activity.slice(0, showFirst);
  const rest = activity.length - shown.length;
  const partTitle = "text-xl leading-7 font-semibold text-balance";

  function showRest() {
    flushSync(() => setShowsAll(true));
    // The button has gone, so the focus goes to the first new one.
    (list.current?.children[showFirst] as HTMLElement | undefined)?.focus();
  }

  return (
    <section
      {...props}
      className={cn(
        "@container bg-background px-4 py-6 text-foreground md:px-8 md:py-8",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex flex-col gap-5 border-b border-border pb-6 @xl:flex-row @xl:items-center @xl:pb-8">
          <div className="flex min-w-0 grow items-center gap-4">
            <Avatar aria-hidden size="xl" name={name} src={image} />
            <div className="min-w-0">
              <Heading className="text-2xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere @xl:text-3xl">
                {name}
              </Heading>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <p className="wrap-anywhere text-muted-foreground">
                  {jobTitle}
                </p>
                {state && <Badge tone={state.tone}>{state.label}</Badge>}
              </div>
            </div>
          </div>
          {(action || menuItems.length > 0) && (
            <div className="flex shrink-0 items-center gap-2 @max-xl:*:first:grow">
              {action}
              {menuItems.length > 0 && (
                <Menu
                  align="end"
                  items={menuItems}
                  linkComponent={Link}
                  trigger={
                    <IconButton
                      label={menuLabel}
                      variant="outline"
                      className="max-md:size-11"
                    >
                      <svg viewBox="0 0 16 16" fill="currentColor">
                        <path d="M3 9.4a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Zm5 0a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Zm5 0a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Z" />
                      </svg>
                    </IconButton>
                  }
                />
              )}
            </div>
          )}
        </div>
        <div
          className={cn(
            "mt-6 grid gap-x-12 gap-y-10 @xl:mt-8",
            detailsSide === "right"
              ? "@3xl:grid-cols-[1fr_17rem]"
              : "@3xl:grid-cols-[17rem_1fr] @3xl:*:last:order-first",
          )}
        >
          <div className="grid min-w-0 content-start gap-10">
            <div>
              <PartHeading className={partTitle}>{workTitle}</PartHeading>
              {work.length === 0 ? (
                <p className="mt-2 text-muted-foreground">{workEmpty}</p>
              ) : (
                <ul className="mt-2 divide-y divide-border">
                  {work.map(({ title, href, detail, state: now }, index) => (
                    <li
                      key={`${title} ${index}`}
                      className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 py-4"
                    >
                      <div className="min-w-0 basis-56 grow">
                        <p className="font-medium wrap-anywhere">
                          {href ? (
                            <Link href={href} className={linkClass}>
                              {title}
                            </Link>
                          ) : (
                            title
                          )}
                        </p>
                        {detail && (
                          <p className="mt-1 text-sm text-pretty wrap-anywhere text-muted-foreground">
                            {detail}
                          </p>
                        )}
                      </div>
                      {now && <Badge tone={now.tone}>{now.label}</Badge>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <PartHeading className={partTitle}>{activityTitle}</PartHeading>
              {activity.length === 0 ? (
                <p className="mt-2 text-muted-foreground">{activityEmpty}</p>
              ) : (
                <ol ref={list} className="mt-4 grid gap-5">
                  {shown.map(({ time, dateTime, text, quote, href }, index) => (
                    <li
                      key={`${time} ${index}`}
                      tabIndex={-1}
                      className="grid gap-x-6 gap-y-0.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring @xl:grid-cols-[9rem_1fr]"
                    >
                      <time
                        dateTime={dateTime}
                        className="text-sm leading-6 text-muted-foreground tabular-nums"
                      >
                        {time}
                      </time>
                      <div className="min-w-0 wrap-anywhere">
                        <p className="text-pretty">
                          {href ? (
                            <Link href={href} className={linkClass}>
                              {text}
                            </Link>
                          ) : (
                            text
                          )}
                        </p>
                        {quote && (
                          <p className="mt-1.5 w-fit rounded-lg bg-muted px-3 py-2 text-pretty">
                            {quote}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              {rest > 0 && (
                <Button
                  variant="outline"
                  onClick={showRest}
                  className="mt-6 max-md:h-11"
                >
                  {moreLabel(rest)}
                </Button>
              )}
            </div>
          </div>
          {/* On a phone it comes first: a number is what people look for. */}
          <div className="min-w-0 @max-3xl:order-first">
            <PartHeading className={partTitle}>{detailsTitle}</PartHeading>
            <dl className="mt-4 grid gap-4 @md:grid-cols-2 @3xl:grid-cols-1">
              {details.map(({ label, value, href }) => (
                <div key={label} className="min-w-0">
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="mt-0.5 wrap-anywhere">
                    {href ? (
                      <a href={href} className={linkClass}>
                        {value}
                      </a>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
