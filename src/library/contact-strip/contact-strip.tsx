"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { getButtonClass } from "@/library/button/button";
import { CopyButton } from "@/library/copy-button/copy-button";

export type ContactStripShift = {
  /** When it starts, as 24-hour HH:MM. */
  from: string;
  /** When it ends. Before `from` means the next day. */
  to: string;
  /** Who picks up and until when, in a sentence or two. */
  line: ReactNode;
};

export interface ContactStripProps extends Omit<
  ComponentProps<"section">,
  "children"
> {
  /** Who picks up when. */
  shifts: readonly ContactStripShift[];
  /** The time where the phone is, as 24-hour HH:MM. Pass a new one to change shifts. */
  now: string;
  /** Said when nobody is on. */
  fallback: ReactNode;
  /** The sentence's level on the page. */
  headingLevel?: 1 | 2 | 3;
  /** The number as people read it, and its `tel:` link. */
  phone: { label: string; href: string };
  email?: string;
  /** Stands before the email. */
  emailLabel?: ReactNode;
  /** What the copy button is called. */
  copyLabel?: string;
  /** An `<img>`, cropped to 21:9 and shown above the sentence. */
  image?: ReactNode;
  /** Always dark, or the quiet ground of the page. */
  tone?: "dark" | "muted";
}

function toMinutes(time: string) {
  const [hours, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function isOn({ from, to }: ContactStripShift, now: string) {
  const [start, end, minute] = [from, to, now].map(toMinutes);
  return start < end
    ? minute >= start && minute < end
    : minute >= start || minute < end;
}

export function ContactStrip({
  shifts,
  now,
  fallback,
  headingLevel = 2,
  phone,
  email,
  emailLabel = "or write to",
  copyLabel = "Copy the email",
  image,
  tone = "dark",
  className,
  ...props
}: ContactStripProps) {
  const Heading = `h${headingLevel}` as const;
  /** A long number gets smaller, because a button never wraps. */
  const isLong = phone.label.length > 16;
  const shift = shifts.find((shift) => isOn(shift, now));

  return (
    <section
      {...props}
      className={cn(
        "flex flex-col justify-center px-4 py-12 text-foreground md:px-8 md:py-16 lg:min-h-80 xl:px-20",
        // The class is for projects that set the mode with one.
        tone === "dark" ? "dark bg-background [color-scheme:dark]" : "bg-muted",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-7xl">
        {image && (
          <div className="relative mb-8 aspect-21/9 overflow-hidden rounded-xl bg-muted lg:mb-12 [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover">
            {image}
          </div>
        )}
        <div className="grid items-center gap-x-6 gap-y-8 lg:grid-cols-12 xl:gap-x-8">
          <Heading className="min-w-0 text-3xl leading-tight font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl lg:col-span-7 xl:text-5xl">
            {shift ? shift.line : fallback}
          </Heading>
          <div className="min-w-0 lg:col-span-4 lg:col-start-9">
            <a
              href={phone.href}
              className={getButtonClass({
                size: "lg",
                className: cn(
                  "h-auto min-h-14 w-full px-4 py-2.5 leading-tight tracking-[-0.02em] tabular-nums sm:w-auto sm:px-6",
                  isLong
                    ? "text-base tracking-normal lg:text-lg"
                    : "text-2xl md:text-3xl xl:text-4xl",
                ),
              })}
            >
              {phone.label}
            </a>
            {email && (
              <div className="mt-3 flex items-center gap-x-1">
                <p className="min-w-0 text-base wrap-anywhere text-muted-foreground">
                  {emailLabel}{" "}
                  <a
                    href={`mailto:${email}`}
                    className="rounded-sm py-3 text-foreground underline decoration-1 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {email}
                  </a>
                </p>
                <CopyButton
                  value={email}
                  variant="ghost"
                  title={copyLabel}
                  className="size-11 px-0 [&>span:last-child]:sr-only"
                >
                  {copyLabel}
                </CopyButton>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
