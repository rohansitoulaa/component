"use client";

import {
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type MenuChoice = {
  /** What the guest picks. It has to be unique in its group. */
  label: string;
  /** What it adds to the price. */
  price?: number;
  /** Not available today. */
  unavailable?: boolean;
};

export type MenuOption = {
  /** What is being chosen, such as "Spice". It has to be unique in the dish. */
  name: string;
  choices: readonly MenuChoice[];
  /** Any number of them, or none. Otherwise it is always exactly one. */
  multiple?: boolean;
};

/** The labels picked, by the name of their option. */
export type MenuPicks = Record<string, string[]>;

/** One of each option that needs one, and no extras. */
function getFirstPicks(options: readonly MenuOption[]): MenuPicks {
  return Object.fromEntries(
    options.map(({ name, choices, multiple }) => {
      const first = choices.find(({ unavailable }) => !unavailable);
      return [name, multiple || !first ? [] : [first.label]];
    }),
  );
}

export interface MenuItemCardProps extends Omit<
  ComponentProps<"article">,
  "children"
> {
  /** The dish. */
  name: string;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** What is in it. */
  description?: ReactNode;
  /** A photo of the dish, such as an `<img>`. It is cropped to a square. */
  photo?: ReactNode;
  /** The side the photo is on. */
  photoSide?: "start" | "end";
  /** The price before options. */
  price: number;
  /** A currency code such as USD, EUR or NPR. */
  currency?: string;
  /** The language the price is written for. */
  locale?: string;
  /** What the guest can choose. With options, the round button opens them first. */
  options?: readonly MenuOption[];
  /** Called with the picks and the price of one with them. */
  onAdd?: (picks: MenuPicks, total: number) => void;
  /** How many are in the order, when the parent keeps the number. */
  count?: number;
  /** The button under the options. The price is added after it. */
  addLabel?: string;
  /** Nothing left today. */
  soldOut?: boolean;
  /** The words when nothing is left. */
  soldOutLabel?: string;
}

export function MenuItemCard({
  name,
  headingLevel = 3,
  description,
  photo,
  photoSide = "end",
  price,
  currency = "USD",
  locale = "en",
  options = [],
  onAdd,
  count,
  addLabel = "Add",
  soldOut = false,
  soldOutLabel = "Sold out",
  className,
  ...props
}: MenuItemCardProps) {
  const Heading = `h${headingLevel}` as const;
  const id = useId();
  const [asked, setAsked] = useState(false);
  const [changed, setChanged] = useState<MenuPicks>({});
  const [ownCount, setOwnCount] = useState(0);
  const roundButton = useRef<HTMLButtonElement>(null);
  const chooses = options.length > 0;
  const open = asked && chooses && !soldOut;
  const ordered = count ?? ownCount;
  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    trailingZeroDisplay: "stripIfInteger",
  });

  // A pick that is no longer on the menu falls back to the first one.
  const first = getFirstPicks(options);
  const picks: MenuPicks = Object.fromEntries(
    options.map(({ name: option, choices, multiple }) => {
      const kept = (changed[option] ?? first[option]).filter((label) =>
        choices.some((choice) => choice.label === label && !choice.unavailable),
      );
      return [option, kept.length > 0 || multiple ? kept : first[option]];
    }),
  );
  const total = options.reduce(
    (sum, { name: option, choices }) =>
      choices.reduce(
        (part, choice) =>
          picks[option].includes(choice.label)
            ? part + (choice.price ?? 0)
            : part,
        sum,
      ),
    price,
  );

  function add() {
    onAdd?.(picks, total);
    setOwnCount((now) => now + 1);
  }

  return (
    <article
      {...props}
      className={cn(
        "w-full min-w-0 rounded-2xl border border-border bg-card text-card-foreground shadow-base",
        className,
      )}
    >
      <div
        className={cn(
          "flex gap-4 p-4",
          photoSide === "start" && "flex-row-reverse",
        )}
      >
        <div className="flex min-w-0 grow flex-col gap-1">
          <Heading className="text-lg font-semibold text-balance wrap-anywhere">
            {name}
          </Heading>
          {description && (
            <p className="text-sm text-pretty wrap-anywhere text-muted-foreground">
              {description}
            </p>
          )}
          <p className="mt-auto pt-2 text-base font-semibold wrap-anywhere tabular-nums">
            {soldOut ? soldOutLabel : money.format(price)}
          </p>
        </div>

        <div
          className={cn(
            "relative shrink-0",
            photo ? "size-28" : "flex w-11 items-end",
          )}
        >
          {photo && (
            <div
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
                // The icon below loads too, being an svg.
                if (event.target instanceof HTMLImageElement) {
                  delete event.currentTarget.dataset.failed;
                }
              }}
              className={cn(
                "group/photo relative size-full overflow-hidden rounded-xl bg-muted [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover data-failed:[&_img]:opacity-0!",
                soldOut && "[&_img]:opacity-50",
              )}
            >
              {photo}
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="absolute top-1/2 left-1/2 hidden size-10 -translate-1/2 text-muted-foreground group-data-failed/photo:block"
              >
                <path d="M3 11h18a9 9 0 0 1-6 8.5H9A9 9 0 0 1 3 11zM9 7.5c0-1.5 1-1.5 1-3M13.5 7.5c0-1.5 1-1.5 1-3" />
              </svg>
            </div>
          )}
          {!soldOut && (
            <button
              ref={roundButton}
              type="button"
              aria-label={`${chooses && open ? "Close" : addLabel} ${name}`}
              aria-expanded={chooses ? open : undefined}
              aria-controls={chooses ? id : undefined}
              onClick={() => (chooses ? setAsked(!open) : add())}
              className={cn(
                "grid size-11 cursor-pointer touch-manipulation place-items-center rounded-full bg-primary text-primary-foreground transition-[background-color,scale] duration-(--duration) ease-(--ease) hover:bg-[color-mix(in_oklab,var(--primary)_88%,var(--card))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-95 motion-reduce:transition-[background-color] motion-reduce:duration-150",
                photo &&
                  "absolute -end-1.5 -bottom-1.5 box-content border-3 border-card",
              )}
            >
              <svg
                aria-hidden
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className={cn(
                  "size-4 transition-[rotate] duration-(--duration) ease-(--ease) motion-reduce:transition-none",
                  open && "rotate-45",
                )}
              >
                <path d="M3 8h10M8 3v10" />
              </svg>
            </button>
          )}
          {ordered > 0 && (
            <span
              // A new number pops in, so the guest sees that it counted.
              key={ordered}
              aria-hidden
              className={cn(
                "absolute -start-2 -top-2 grid h-7 min-w-7 place-items-center rounded-full border-2 border-card bg-foreground px-1.5 text-sm font-semibold text-background tabular-nums transition-[scale,opacity] duration-(--duration) ease-(--ease) starting:scale-75 starting:opacity-0 motion-reduce:transition-opacity motion-reduce:duration-150",
                !photo && "start-2 top-0",
              )}
            >
              {ordered}
            </span>
          )}
        </div>
      </div>

      {chooses && (
        <div
          id={id}
          inert={!open}
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-[calc(var(--duration)*1.25)] ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150",
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="flex flex-col gap-4 p-4 pt-1">
              {options.map(({ name: option, choices, multiple }) => (
                <fieldset key={option} className="min-w-0">
                  <legend className="pb-2 text-sm font-medium wrap-anywhere">
                    {option}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {choices.map((choice) => (
                      <label
                        key={choice.label}
                        className="relative flex min-h-11 max-w-full cursor-pointer touch-manipulation items-center gap-2 rounded-lg border border-input px-3 py-2 text-sm transition-[background-color,border-color] duration-(--duration) ease-(--ease) select-none not-has-checked:not-has-disabled:hover:bg-accent has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-disabled:cursor-not-allowed has-disabled:opacity-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-reduce:duration-150"
                      >
                        <input
                          type={multiple ? "checkbox" : "radio"}
                          name={`${id}-${option}`}
                          checked={picks[option].includes(choice.label)}
                          disabled={choice.unavailable}
                          onChange={(event) => {
                            const others = multiple
                              ? picks[option].filter(
                                  (label) => label !== choice.label,
                                )
                              : [];
                            setChanged({
                              ...changed,
                              [option]: event.target.checked
                                ? [...others, choice.label]
                                : others,
                            });
                          }}
                          className="absolute inset-0 cursor-[inherit] appearance-none outline-none"
                        />
                        {multiple && (
                          <svg
                            aria-hidden
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="size-4 shrink-0"
                          >
                            <rect x="1" y="1" width="14" height="14" rx="3" />
                            {picks[option].includes(choice.label) && (
                              <path
                                d="m4.5 8.5 2.5 2.5 4.5-5.5"
                                strokeWidth="2"
                              />
                            )}
                          </svg>
                        )}
                        <span className="min-w-0 wrap-anywhere">
                          {choice.label}
                        </span>
                        {choice.price !== undefined && choice.price !== 0 && (
                          <span className="font-medium tabular-nums">
                            {choice.price > 0 && "+"}
                            {money.format(choice.price)}
                          </span>
                        )}
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
              <button
                type="button"
                onClick={() => {
                  add();
                  setAsked(false);
                  // The next one starts from the menu again.
                  setChanged({});
                  // This button is about to be out of reach.
                  roundButton.current?.focus({ preventScroll: true });
                }}
                className="flex min-h-11 w-full cursor-pointer touch-manipulation items-center justify-center rounded-lg bg-primary px-4 text-base font-semibold whitespace-nowrap text-primary-foreground tabular-nums transition-[background-color,scale] duration-(--duration) ease-(--ease) select-none hover:bg-primary/85 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary-foreground motion-safe:active:scale-[0.98] motion-reduce:transition-[background-color] motion-reduce:duration-150"
              >
                {addLabel} {money.format(total)}
              </button>
            </div>
          </div>
        </div>
      )}
      <span role="status" className="sr-only">
        {ordered > 0 && `${ordered} ${name} in the order`}
      </span>
    </article>
  );
}
