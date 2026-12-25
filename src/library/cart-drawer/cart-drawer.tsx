"use client";

import { Drawer } from "@base-ui/react/drawer";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
  type ElementType,
  type ReactNode,
  type RefObject,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";
import { Button, getButtonClass } from "@/library/button/button";
import { CountUp } from "@/library/count-up/count-up";
import { IconButton } from "@/library/icon-button/icon-button";
import { NumberStepper } from "@/library/number-stepper/number-stepper";

export type CartDrawerItem = {
  id: string;
  name: string;
  /** Such as the size. */
  detail?: ReactNode;
  /** For one, in the currency's smallest unit: 2600 is £26. */
  price: number;
  /** What one cost when it was put in, if that has changed. */
  was?: number;
  quantity: number;
  /** How many there are to sell. */
  max?: number;
  /** An `<img>` or `next/image`. It is cropped to a square. */
  image?: ReactNode;
  href?: string;
};

/** Something small to say what is missing for free delivery. */
export type CartDrawerSuggestion = {
  /** As it reads after "One more". */
  name: string;
  price: number;
};

export interface CartDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  items: readonly CartDrawerItem[];
  onQuantityChange: (id: string, quantity: number) => void;
  /** Called once the time to put it back has passed, or when the drawer closes or someone goes to pay. */
  onRemove: (id: string) => unknown;
  /** The cheapest of these that reaches free delivery is the one that's named. */
  suggest?: readonly CartDrawerSuggestion[];
  /** Delivery is free from this much. Leave it out if it never is. */
  freeFrom?: number;
  /** What delivery costs until then. */
  delivery?: number;
  /** Called with what is left in the bag. Return a promise to show that it's on its way. */
  onCheckout: (items: CartDrawerItem[]) => unknown;
  /** Where an empty bag leads. */
  emptyAction?: { label: ReactNode; href: string };
  /** The side it comes from on a wide screen. On a phone it's the bottom. */
  side?: "right" | "left";
  /** Gets the focus on closing. Without it, whatever had it before opening does. */
  finalFocus?: RefObject<HTMLElement | null>;
  /** How long something can be put back, in milliseconds. */
  undoTime?: number;
  currency?: string;
  /** The language prices are written for. */
  locale?: string;
  /** Used for the links, such as `Link` from `next/link`. */
  linkComponent?: ElementType;
  closeLabel?: string;
  emptyText?: ReactNode;
  removeLabel?: string;
  removedText?: string;
  undoLabel?: string;
  removeFailedText?: string;
  getQuantityLabel?: (name: string) => string;
  getStockText?: (count: number) => string;
  getPriceChangeText?: (now: string, was: string) => string;
  getCountText?: (count: number) => string;
  deliveryLabel?: string;
  freeText?: string;
  getSuggestText?: (name: string) => string;
  getFreeFromText?: (price: string) => string;
  /** Stands before the total on the button. */
  payLabel?: string;
  payFailedText?: string;
  className?: string;
}

export function CartDrawer({
  open,
  onOpenChange,
  title = "Your bag",
  items,
  onQuantityChange,
  onRemove,
  suggest = [],
  freeFrom,
  delivery = 0,
  onCheckout,
  emptyAction,
  side = "right",
  finalFocus,
  undoTime = 6000,
  currency = "GBP",
  locale = "en-GB",
  linkComponent: Link = "a",
  closeLabel = "Close",
  emptyText = "Nothing here yet.",
  removeLabel = "Take out",
  removedText = "Taken out",
  undoLabel = "Put it back",
  removeFailedText = "That didn’t come out. Try again.",
  getQuantityLabel = (name) => `How many, ${name}`,
  getStockText = (count) => `We have ${count}`,
  getPriceChangeText = (now, was) => `Now ${now}, it was ${was}`,
  getCountText = (count) => `${count} ${count === 1 ? "thing" : "things"}`,
  deliveryLabel = "Delivery",
  freeText = "Delivery is free.",
  getSuggestText = (name) => `One more ${name} and delivery is free.`,
  getFreeFromText = (price) => `Delivery is free from ${price}.`,
  payLabel = "Pay",
  payFailedText = "We couldn’t get to the till. Nothing was taken.",
  className,
}: CartDrawerProps) {
  const wide = useWide();
  const byKey = useLastInputWasKey();
  const reducedMotion = useReducedMotion();
  /** Taken out, but still in its row. "leaving" can't be put back any more. */
  const [taken, setTaken] = useState<Record<string, "waiting" | "leaving">>({});
  const [paying, setPaying] = useState(false);
  const [problem, setProblem] = useState<"pay" | { id: string }>();
  /** Open since the page loaded. Nobody asked for it, so it leaves the focus. */
  const [sinceLoad, setSinceLoad] = useState(open);
  if (sinceLoad && !open) setSinceLoad(false);
  const list = useRef<HTMLUListElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  const left = items.filter(({ id }) => !taken[id]);
  const goods = left.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const missing = freeFrom === undefined ? Infinity : freeFrom - goods;
  const isFree = delivery === 0 || missing <= 0;
  const total = goods + (isFree ? 0 : delivery);
  const helper = suggest
    .filter(({ price }) => price >= missing)
    .toSorted((a, b) => a.price - b.price)
    .at(0);
  const money = getMoney(currency, locale);

  const from = wide ? side : "bottom";

  /** Makes it final. From here on it is the parent's to take out. */
  async function settle(id: string) {
    if (taken[id] !== "waiting") return;
    const row = list.current?.querySelector(`[data-id="${CSS.escape(id)}"]`);
    if (row?.contains(document.activeElement)) {
      const next = row.nextElementSibling ?? row.previousElementSibling;
      const button = next?.querySelector<HTMLElement>("[data-take-out]");
      (button ?? closeButton.current)?.focus();
    }
    setTaken((all) => ({ ...all, [id]: "leaving" }));
    try {
      await onRemove(id);
    } catch {
      setProblem({ id });
    }
    setTaken((all) =>
      Object.fromEntries(Object.entries(all).filter(([key]) => key !== id)),
    );
  }
  function settleAll() {
    for (const id of Object.keys(taken)) settle(id);
  }

  async function pay() {
    setProblem(undefined);
    settleAll();
    try {
      const result = onCheckout(left);
      if (result instanceof Promise) {
        setPaying(true);
        await result;
      }
    } catch {
      setProblem("pay");
    } finally {
      setPaying(false);
    }
  }

  return (
    <Drawer.Root
      open={open}
      onOpenChange={(next) => onOpenChange(next)}
      swipeDirection={from === "bottom" ? "down" : from}
    >
      <Drawer.Portal>
        {/* Always a dark layer. The class is for projects that set the mode
            with one. */}
        <Drawer.Backdrop
          className={cn(
            "dark fixed inset-0 z-50 bg-background/70 opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] [color-scheme:dark] data-ending-style:opacity-0 data-ending-style:duration-200 data-starting-style:opacity-0 data-swiping:duration-0 motion-reduce:duration-150",
            byKey && "transition-none",
          )}
        />
        <Drawer.Viewport className="fixed inset-0 z-50 flex flex-col overflow-clip">
          <Drawer.Popup
            initialFocus={sinceLoad ? false : undefined}
            finalFocus={finalFocus}
            onPointerDownCapture={() => {
              // Caught on its way out. It has to be open again before the
              // drag begins, a moment later, so that the finger gets hold.
              if (!open) flushSync(() => onOpenChange(true));
            }}
            className={cn(
              "flex flex-col bg-background text-foreground outline-none transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:duration-200 data-swiping:transition-none data-swiping:select-none motion-reduce:duration-150 motion-reduce:data-ending-style:[transform:none] motion-reduce:data-ending-style:opacity-0 motion-reduce:data-starting-style:[transform:none] motion-reduce:data-starting-style:opacity-0",
              places[from],
              byKey && "transition-none",
              className,
            )}
          >
            <OnLeave onLeave={settleAll} />
            {from === "bottom" && (
              <span
                aria-hidden
                className="mx-auto mt-2 -mb-2 h-1 w-10 shrink-0 rounded-full bg-border"
              />
            )}
            <div className="flex shrink-0 items-center justify-between gap-4 px-4 py-3 md:px-6 md:py-5">
              <Drawer.Title className="min-w-0 text-2xl font-semibold tracking-[-0.02em] wrap-anywhere">
                {title}
              </Drawer.Title>
              <Drawer.Close
                render={
                  <IconButton
                    ref={closeButton}
                    label={closeLabel}
                    variant="ghost"
                    className="-mr-3 size-11"
                  >
                    <svg
                      aria-hidden
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    >
                      <path d="m5 5 10 10M15 5 5 15" />
                    </svg>
                  </IconButton>
                }
              />
            </div>

            <Drawer.Content
              inert={paying}
              className="min-h-0 grow overflow-y-auto overscroll-contain px-4 pb-6 md:px-6"
            >
              {items.length === 0 ? (
                <div className="pt-4">
                  <p className="text-lg text-pretty">{emptyText}</p>
                  {emptyAction && (
                    <Link
                      href={emptyAction.href}
                      onClick={() => onOpenChange(false)}
                      className={getButtonClass({
                        size: "lg",
                        className: "mt-6",
                      })}
                    >
                      {emptyAction.label}
                    </Link>
                  )}
                </div>
              ) : (
                <ul ref={list} className="relative">
                  <AnimatePresence initial={false} mode="popLayout">
                    {items.map((item) => (
                      <motion.li
                        key={item.id}
                        data-id={item.id}
                        layout={reducedMotion ? false : "position"}
                        layoutDependency={items.length}
                        exit={{ opacity: 0 }}
                        transition={{
                          duration: 0.2,
                          ease: [0.77, 0, 0.175, 1],
                        }}
                        className="border-t border-border py-4 first:border-t-0 first:pt-2"
                      >
                        <Row
                          item={item}
                          hasPhoto={items.some(({ image }) => image)}
                          taken={taken[item.id]}
                          undoTime={undoTime}
                          linkComponent={Link}
                          format={money.exact}
                          onQuantityChange={(quantity) => {
                            setProblem(undefined);
                            onQuantityChange(item.id, quantity);
                          }}
                          onTake={() => {
                            setProblem(undefined);
                            setTaken({ ...taken, [item.id]: "waiting" });
                          }}
                          onPutBack={() => {
                            const rest = { ...taken };
                            delete rest[item.id];
                            setTaken(rest);
                          }}
                          onTimeUp={() => settle(item.id)}
                          failed={
                            typeof problem === "object" &&
                            problem.id === item.id
                              ? removeFailedText
                              : undefined
                          }
                          stockText={
                            item.max !== undefined && item.quantity >= item.max
                              ? getStockText(item.max)
                              : undefined
                          }
                          priceText={
                            item.was !== undefined && item.was !== item.price
                              ? getPriceChangeText(
                                  money.short(item.price),
                                  money.short(item.was),
                                )
                              : undefined
                          }
                          quantityLabel={getQuantityLabel(item.name)}
                          removeLabel={removeLabel}
                          removedText={removedText}
                          undoLabel={undoLabel}
                        />
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </Drawer.Content>

            {left.length > 0 && (
              <div className="shrink-0 border-t border-border bg-card px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-card-foreground md:px-6 md:pb-6">
                <dl className="space-y-1 text-base">
                  <Amount
                    label={getCountText(
                      left.reduce((sum, { quantity }) => sum + quantity, 0),
                    )}
                  >
                    {money.exact(goods)}
                  </Amount>
                  {!isFree && (
                    <Amount label={deliveryLabel}>
                      {money.exact(delivery)}
                    </Amount>
                  )}
                </dl>
                {(isFree || freeFrom !== undefined) && (
                  <p
                    role="status"
                    className="mt-1 text-base text-pretty wrap-anywhere"
                  >
                    {isFree
                      ? freeText
                      : helper
                        ? getSuggestText(helper.name)
                        : getFreeFromText(money.short(freeFrom ?? 0))}
                  </p>
                )}
                {problem === "pay" && (
                  <p role="alert" className="mt-3 text-base text-destructive">
                    {payFailedText}
                  </p>
                )}
                <Button
                  size="lg"
                  loading={paying}
                  onClick={pay}
                  className="mt-4 w-full"
                >
                  <span>
                    {payLabel}{" "}
                    <CountUp
                      value={total / money.unit}
                      from={total / money.unit}
                      decimals={money.decimals}
                      duration={250}
                      locale={locale}
                      format={{ style: "currency", currency }}
                    />
                  </span>
                </Button>
              </div>
            )}
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

/** Leaving is not putting back: closing, reloading and moving on all count. */
function OnLeave({ onLeave }: { onLeave: () => void }) {
  const leave = useEffectEvent(onLeave);
  useEffect(() => {
    const onHide = () => leave();
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      onHide();
    };
  }, []);
  return null;
}

const places = {
  bottom:
    "mt-auto h-[92svh] w-full [transform:translateY(var(--drawer-swipe-movement-y))] rounded-t-2xl data-ending-style:[transform:translateY(100%)] data-starting-style:[transform:translateY(100%)]",
  right:
    "ml-auto h-full w-[30rem] max-w-full [transform:translateX(var(--drawer-swipe-movement-x))] data-ending-style:[transform:translateX(100%)] data-starting-style:[transform:translateX(100%)]",
  left: "mr-auto h-full w-[30rem] max-w-full [transform:translateX(var(--drawer-swipe-movement-x))] data-ending-style:[transform:translateX(-100%)] data-starting-style:[transform:translateX(-100%)]",
};

function Amount({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 tabular-nums">
      <dt className="min-w-0 wrap-anywhere">{label}</dt>
      <dd className="shrink-0">{children}</dd>
    </div>
  );
}

function Row({
  item,
  hasPhoto,
  taken,
  undoTime,
  linkComponent: Link,
  format,
  onQuantityChange,
  onTake,
  onPutBack,
  onTimeUp,
  failed,
  stockText,
  priceText,
  quantityLabel,
  removeLabel,
  removedText,
  undoLabel,
}: {
  item: CartDrawerItem;
  /** One without a photo keeps the place of its own, unless none has one. */
  hasPhoto: boolean;
  taken?: "waiting" | "leaving";
  undoTime: number;
  linkComponent: ElementType;
  format: (price: number) => string;
  onQuantityChange: (quantity: number) => void;
  onTake: () => void;
  onPutBack: () => void;
  onTimeUp: () => void;
  failed?: string;
  stockText?: string;
  priceText?: string;
  quantityLabel: string;
  removeLabel: string;
  removedText: string;
  undoLabel: string;
}) {
  const { name, detail, price, quantity, max, image, href } = item;
  /** The field is empty while someone types another number. */
  const [emptied, setEmptied] = useState(false);
  const pressedAt = useRef(-Infinity);
  const timeUp = useEffectEvent(onTimeUp);
  const out = Boolean(taken);

  useEffect(() => {
    if (taken !== "waiting") return;
    const timer = setTimeout(() => timeUp(), undoTime);
    return () => clearTimeout(timer);
  }, [taken, undoTime]);

  return (
    <div className="flex gap-4">
      {hasPhoto && (
        <div
          className={cn(
            "relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150 [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover",
            out && "opacity-40",
          )}
        >
          {image}
        </div>
      )}
      <div className="flex min-w-0 grow flex-col">
        <div
          className={cn(
            "flex items-baseline justify-between gap-4",
            out && "text-muted-foreground",
          )}
        >
          <h3 className="min-w-0 text-lg leading-snug font-semibold wrap-anywhere">
            {href && !out ? (
              <Link
                href={href}
                className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {name}
              </Link>
            ) : (
              name
            )}
          </h3>
          <p className={cn("shrink-0 tabular-nums", out && "line-through")}>
            {format(price * quantity)}
          </p>
        </div>
        {detail && (
          <p className="text-base wrap-anywhere text-muted-foreground">
            {detail}
          </p>
        )}
        {priceText && !out && (
          <p className="text-base text-pretty">{priceText}</p>
        )}
        <div className="mt-auto flex min-h-13 flex-wrap items-end justify-between gap-x-2 gap-y-1 pt-2">
          {out ? (
            <p className="flex min-h-11 items-center text-base">
              {removedText}
            </p>
          ) : (
            <NumberStepper
              aria-label={quantityLabel}
              min={1}
              max={max}
              value={emptied ? null : quantity}
              onValueChange={(next) => {
                setEmptied(next === null);
                if (next !== null && next !== quantity) onQuantityChange(next);
              }}
              onBlur={() => setEmptied(false)}
            />
          )}
          {/* One button for both, so focus stays where it is. */}
          <button
            type="button"
            data-take-out
            disabled={taken === "leaving"}
            aria-label={`${out ? undoLabel : removeLabel}, ${name}`}
            onClick={() => {
              // The rest of a double click doesn't turn it back.
              const now = performance.now();
              if (now - pressedAt.current < 500) return;
              pressedAt.current = now;
              if (out) onPutBack();
              else onTake();
            }}
            className={cn(
              "relative min-h-11 cursor-pointer rounded-lg text-base whitespace-nowrap transition-[background-color,scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-ring motion-safe:active:scale-[0.97] motion-reduce:transition-[background-color] motion-reduce:duration-150",
              out
                ? "bg-secondary px-4 font-semibold text-secondary-foreground hover:bg-secondary/70"
                : "-mr-2 px-2 underline decoration-1 underline-offset-4 hover:decoration-2",
            )}
          >
            {out ? undoLabel : removeLabel}
            {taken === "waiting" && <TimeLeft time={undoTime} />}
          </button>
        </div>
        {(stockText || failed) && !out && (
          <p
            role={failed ? "alert" : undefined}
            className={cn("mt-1 text-base", failed && "text-destructive")}
          >
            {failed ?? stockText}
          </p>
        )}
        <span role="status" className="sr-only">
          {out && `${name}, ${removedText}`}
        </span>
      </div>
    </div>
  );
}

/** A line under the words that runs out with the time. */
function TimeLeft({ time }: { time: number }) {
  return (
    <span
      aria-hidden
      className="absolute inset-x-4 bottom-1.5 h-0.5 origin-left animate-[cart-drawer-time_linear_forwards] rounded-full bg-current motion-reduce:hidden rtl:origin-right"
      style={{ animationDuration: `${time}ms` }}
    >
      <style href="cart-drawer" precedence="component">
        {"@keyframes cart-drawer-time { to { transform: scaleX(0); } }"}
      </style>
    </span>
  );
}

const wideQuery = "(min-width: 48rem)";
function onWideChange(update: () => void) {
  const query = matchMedia(wideQuery);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

/** Whether there is room for a drawer at the side. */
function useWide() {
  return useSyncExternalStore(
    onWideChange,
    () => matchMedia(wideQuery).matches,
    () => false,
  );
}

/** The page opens the drawer, so this is how it knows that a key did: then it
    is there at once. */
function useLastInputWasKey() {
  const [byKey, setByKey] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const options = { capture: true, signal: controller.signal };
    window.addEventListener("keydown", () => setByKey(true), options);
    window.addEventListener("pointerdown", () => setByKey(false), options);
    return () => controller.abort();
  }, []);
  return byKey;
}

/** Prices are whole numbers of the smallest unit. These write them out. */
function getMoney(currency: string, locale: string) {
  const style = { style: "currency", currency } as const;
  const exact = new Intl.NumberFormat(locale, style);
  const short = new Intl.NumberFormat(locale, {
    ...style,
    trailingZeroDisplay: "stripIfInteger",
  });
  const decimals = exact.resolvedOptions().maximumFractionDigits ?? 2;
  const unit = 10 ** decimals;
  return {
    unit,
    decimals,
    exact: (price: number) => exact.format(price / unit),
    short: (price: number) => short.format(price / unit),
  };
}
