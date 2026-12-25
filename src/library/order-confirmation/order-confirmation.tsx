"use client";

import {
  useId,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { Button, getButtonClass } from "@/library/button/button";
import { CopyButton } from "@/library/copy-button/copy-button";
import { LineDraw } from "@/library/line-draw/line-draw";

export type OrderConfirmationStep = {
  /** When, such as "Thursday". */
  day: string;
  /** What happens then. It goes on after the day and a comma. */
  text: string;
  done?: boolean;
};

export type OrderConfirmationAction = {
  label: string;
  href: string;
  /** Under the button, such as until when it can be done. */
  hint?: ReactNode;
};

export interface OrderConfirmationProps extends Omit<
  ComponentProps<"section">,
  "title"
> {
  /** What just happened, with their name in it. */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2;
  /** Under the heading, such as where the receipt went. */
  text?: ReactNode;
  orderNumber: string;
  /** How the order stands. The parcel shows it: no string while it isn't paid or once it's cancelled. */
  status?: "on its way" | "delivered" | "late" | "unpaid" | "cancelled";
  /** What happens next, a day at a time. */
  steps?: readonly OrderConfirmationStep[];
  /** Where it goes, one line each, as it's written on the parcel. */
  address: readonly string[];
  /** What sending it cost, for the stamp. */
  postage?: string;
  /** A small drawing for the stamp. */
  stamp?: ReactNode;
  /** Shows the parcel. Without it the address is written under the text. */
  showParcel?: boolean;
  /** Ties the string once. Turn it off for someone who opens the page again. */
  drawString?: boolean;
  /** What can still be done, the likeliest first. */
  actions?: readonly OrderConfirmationAction[];
  /** What they bought, such as an `OrderSummary` with editable off. */
  children?: ReactNode;
  getOrderLabel?: (orderNumber: string) => string;
  copyLabel?: string;
  /** Prints the page, or saves it as a PDF. Empty leaves the button out. */
  printLabel?: string;
  doneLabel?: string;
  /** Used for the links, such as `Link` from `next/link`. */
  linkComponent?: ElementType;
}

export function OrderConfirmation({
  title,
  headingLevel = 1,
  text,
  orderNumber,
  status = "on its way",
  steps = [],
  address,
  postage,
  stamp,
  showParcel = true,
  drawString = true,
  actions = [],
  children,
  getOrderLabel = (number) => `Order ${number}`,
  copyLabel = "Copy",
  printLabel = "Print or save",
  doneLabel = "Done",
  linkComponent: Link = "a",
  className,
  ...props
}: OrderConfirmationProps) {
  const Heading = `h${headingLevel}` as const;
  const id = useId();
  const isTied = status !== "unpaid" && status !== "cancelled";

  return (
    <section
      aria-labelledby={`${id}-title`}
      {...props}
      className={cn(
        // On paper it is always the light theme.
        "bg-background px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20 print:p-0 print:scheme-light",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="grid items-start gap-x-8 gap-y-8 lg:grid-cols-12">
          {showParcel && (
            <Parcel
              address={address}
              postage={postage}
              stamp={stamp}
              isTied={isTied}
              draw={drawString && status === "on its way"}
              isFaded={status === "cancelled"}
            />
          )}
          <div className="min-w-0 lg:col-span-7 lg:row-start-1">
            <Heading
              id={`${id}-title`}
              className="text-3xl leading-tight font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl"
            >
              {title}
            </Heading>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="min-w-0 text-lg wrap-anywhere">
                {getOrderLabel(orderNumber)}
              </p>
              <CopyButton
                value={orderNumber}
                aria-label={`${copyLabel}, ${getOrderLabel(orderNumber)}`}
                className="h-11 print:hidden"
              >
                {copyLabel}
              </CopyButton>
            </div>
            {text && (
              <p className="mt-2 max-w-xl text-lg text-pretty wrap-anywhere">
                {text}
              </p>
            )}
            {/* Paper has no use for a drawing of a parcel. */}
            <address
              className={cn(
                "mt-4 text-lg not-italic wrap-anywhere",
                showParcel && "hidden print:block",
              )}
            >
              {address.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
            {steps.length > 0 && (
              <ol className="mt-8 max-w-xl border-t border-border text-lg">
                {steps.map(({ day, text: happens, done }) => (
                  <li
                    key={`${day} ${happens}`}
                    className={cn(
                      "flex items-start gap-4 border-b border-border py-3",
                      done && "text-muted-foreground",
                    )}
                  >
                    <p className="min-w-0 grow text-pretty wrap-anywhere">
                      <span className="font-semibold">{day}</span>, {happens}
                    </p>
                    {done && (
                      <svg
                        role="img"
                        aria-label={doneLabel}
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="mt-1 size-5 shrink-0"
                      >
                        <path d="m4.5 10.5 3.5 3.5 7.5-8" />
                      </svg>
                    )}
                  </li>
                ))}
              </ol>
            )}
            <div className="mt-8 flex flex-wrap items-start gap-x-4 gap-y-4 print:hidden">
              {actions.map(({ label, href, hint }, index) => (
                <div key={label} className="w-full sm:w-auto">
                  <Link
                    href={href}
                    aria-describedby={hint ? `${id}-${index}` : undefined}
                    className={getButtonClass({
                      variant: index === 0 ? "primary" : "outline",
                      size: "lg",
                      className: "w-full px-4 sm:w-auto sm:px-6",
                    })}
                  >
                    {label}
                  </Link>
                  {hint && (
                    <p
                      id={`${id}-${index}`}
                      className="mt-2 text-center text-base text-muted-foreground"
                    >
                      {hint}
                    </p>
                  )}
                </div>
              ))}
              {printLabel && (
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={() => window.print()}
                  className="w-full px-4 sm:w-auto"
                >
                  {printLabel}
                </Button>
              )}
            </div>
          </div>
        </div>
        {children && (
          <div className="mt-12 xl:mt-16 print:mt-8 print:break-inside-avoid">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}

function Parcel({
  address,
  postage,
  stamp,
  isTied,
  draw,
  isFaded,
}: {
  address: readonly string[];
  postage?: string;
  stamp?: ReactNode;
  isTied: boolean;
  draw: boolean;
  isFaded: boolean;
}) {
  return (
    <div
      className={cn(
        "w-full max-w-md min-w-0 [@media(max-height:30rem)]:max-w-xs lg:col-span-5 xl:col-span-4 xl:col-start-9 print:hidden",
        isFaded && "opacity-60",
      )}
    >
      <div className="relative overflow-hidden rounded-xl bg-secondary pt-[26%] pr-4 pb-4 pl-[26%] text-secondary-foreground">
        {isTied && (
          <LineDraw
            // Waits for the page to be there, then goes round once.
            trigger={draw ? "view" : "manual"}
            duration={1200}
            className="pointer-events-none absolute inset-0"
          >
            {/* As wide as the parcel. A tall parcel shows more of its length. */}
            <svg
              aria-hidden
              viewBox="0 0 400 1200"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="absolute inset-x-0 top-0 h-auto w-full"
            >
              <path d="M0 52H400" />
              <path d="M52 0V1200" />
              <path d="M52 52C30 12 4 22 12 38S36 54 52 52C70 12 104 8 100 28S72 54 52 52" />
              <path d="M52 52C46 68 40 76 28 84M52 52C62 66 72 72 86 78" />
            </svg>
          </LineDraw>
        )}
        <div className="relative rounded-lg bg-card p-4 text-card-foreground">
          {postage && (
            <div
              aria-hidden
              className="float-right mb-2 ml-4 h-20 w-15 bg-primary text-center text-primary-foreground [mask:radial-gradient(3px,#0000_98%,#000)_-5px_-5px/10px_10px,linear-gradient(#000_0_0)_center/calc(100%-10px)_calc(100%-10px)_no-repeat]"
            >
              <div className="flex h-full flex-col items-center justify-center gap-1">
                <span className="w-7 empty:hidden [&_svg]:h-auto [&_svg]:w-full">
                  {stamp}
                </span>
                <span className="text-base font-semibold tabular-nums">
                  {postage}
                </span>
              </div>
            </div>
          )}
          <address className="text-lg leading-snug font-medium not-italic wrap-anywhere">
            {address.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
        </div>
      </div>
    </div>
  );
}
