"use client";

import { Drawer } from "@base-ui/react/drawer";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/library/button/button";
import { ChoiceChips } from "@/library/choice-chips/choice-chips";
import { IconButton } from "@/library/icon-button/icon-button";
import { Select } from "@/library/select/select";
import { Slider } from "@/library/slider/slider";
import { Switch } from "@/library/switch/switch";

export type ShopGridProduct = {
  id: string;
  name: string;
  /** A short line under the name, such as its size. */
  detail?: ReactNode;
  /** In the currency's smallest unit: 2600 is £26. */
  price: number;
  /** The values of the chips it belongs to. */
  uses?: readonly string[];
  href?: string;
  /** An `<img>` or `next/image`. It is cropped to 4:3. When no product has one, the cards are text only. */
  image?: ReactNode;
  /** Takes the place of the button, so say it in words: "Sold out. Next firing 14 May." */
  soldOut?: ReactNode;
};

export type ShopGridFilters = {
  /** Values of the chosen chips. A product fits when it has one of them. */
  uses: string[];
  /** The lowest and highest price, in the smallest unit. Left out when any price will do. */
  price?: [low: number, high: number];
  inStock: boolean;
};

export type ShopGridSort = "ours" | "cheapest" | "dearest";

const noFilters: ShopGridFilters = { uses: [], inStock: false };

export interface ShopGridProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title?: ReactNode;
  headingLevel?: 1 | 2 | 3;
  /** Everything there is. The section filters and sorts it. */
  products: readonly ShopGridProduct[];
  /** The chips, in order. */
  uses?: readonly { value: string; label: string }[];
  /** What is chosen, when the parent keeps it. */
  filters?: ShopGridFilters;
  /** What is chosen at first, when the section keeps it. */
  defaultFilters?: Partial<ShopGridFilters>;
  /** Called with every change, so the page can write it to the address. */
  onFiltersChange?: (filters: ShopGridFilters) => void;
  sort?: ShopGridSort;
  onSortChange?: (sort: ShopGridSort) => void;
  /** Return a promise to show that it's on its way. Without it nothing can be added. */
  onAdd?: (product: ShopGridProduct) => unknown;
  /** How many are in the bag by product id, when the parent keeps the bag. */
  inBag?: Readonly<Record<string, number>>;
  /** Products in a row on a wide screen. */
  columns?: 3 | 4;
  /** Shows the chips, the prices and the sorting. */
  showFilters?: boolean;
  /** How many to show before "Show more". */
  pageSize?: number;
  loading?: boolean;
  /** Shows `failedText` instead of the products. */
  failed?: boolean;
  onRetry?: () => void;
  currency?: string;
  /** The language prices are written for. */
  locale?: string;
  sortLabel?: string;
  sortLabels?: Record<ShopGridSort, string>;
  /** Over the two knobs. */
  getPriceText?: (low: string, high: string) => string;
  inStockLabel?: string;
  /** Opens the prices and the sorting on a phone. */
  moreFiltersLabel?: string;
  doneLabel?: string;
  closeLabel?: string;
  clearLabel?: string;
  addLabel?: string;
  /** On the button once some are in the bag. */
  getInBagText?: (count: number) => string;
  /** What screen readers hear for the button. Keep the words on it in there. */
  getAddLabel?: (name: string, count: number) => string;
  addFailedText?: string;
  /** The line over the products. */
  getCountText?: (count: number, filters: ShopGridFilters) => string;
  /** When nothing fits. `nearest` is the closest price there is. */
  getEmptyText?: (filters: ShopGridFilters, nearest?: string) => string;
  /** Widens the prices up to the nearest one. */
  showNearestLabel?: string;
  /** Turns "in stock only" off. */
  showSoldOutLabel?: string;
  getMoreLabel?: (count: number) => string;
  loadingText?: string;
  failedText?: ReactNode;
  retryLabel?: string;
}

export function ShopGrid({
  title = "What are you having?",
  headingLevel = 2,
  products,
  uses = [],
  filters,
  defaultFilters,
  onFiltersChange,
  sort,
  onSortChange,
  onAdd,
  inBag,
  columns = 4,
  showFilters = true,
  pageSize = 12,
  loading = false,
  failed = false,
  onRetry,
  currency = "GBP",
  locale = "en-GB",
  sortLabel = "Sort",
  sortLabels = {
    ours: "Our order",
    cheapest: "Cheapest first",
    dearest: "Dearest first",
  },
  getPriceText = (low, high) => `Price, ${low} to ${high}`,
  inStockLabel = "In stock only",
  moreFiltersLabel = "Price and sorting",
  doneLabel = "Done",
  closeLabel = "Close",
  clearLabel = "Show everything",
  addLabel = "Add",
  getInBagText = (count) => `${count} in the bag`,
  getAddLabel = (name, count) =>
    count > 0
      ? `Add another ${name}, ${count} in the bag`
      : `Add ${name} to the bag`,
  addFailedText = "That didn’t go in. Try again.",
  getCountText,
  getEmptyText,
  showNearestLabel = "Show it",
  showSoldOutLabel = "Show what’s sold out",
  getMoreLabel = (count) => `Show ${count} more`,
  loadingText = "Fetching the shelves",
  failedText = "The shelves didn’t load.",
  retryLabel = "Try again",
  className,
  ...props
}: ShopGridProps) {
  const Heading = `h${headingLevel}` as const;
  const headingId = useId();
  const [ownFilters, setOwnFilters] = useState<ShopGridFilters>({
    ...noFilters,
    ...defaultFilters,
  });
  const [ownSort, setOwnSort] = useState<ShopGridSort>("ours");
  const [ownBag, setOwnBag] = useState<Record<string, number>>({});
  const [adding, setAdding] = useState<ReadonlySet<string>>(new Set());
  const [notAdded, setNotAdded] = useState<string>();
  const [pages, setPages] = useState(1);
  const reducedMotion = useReducedMotion();
  const list = useRef<HTMLUListElement>(null);
  const summary = useRef<HTMLParagraphElement>(null);
  /** The first of the products "Show more" brought. */
  const firstNew = useRef<string>(undefined);

  const chosen = showFilters ? (filters ?? ownFilters) : noFilters;
  const order = showFilters ? (sort ?? ownSort) : "ours";
  const bag = inBag ?? ownBag;

  const money = getMoney(currency, locale);
  const range = getRange(products, money.unit);
  const fitsUse = (product: ShopGridProduct) =>
    chosen.uses.length === 0 ||
    chosen.uses.some((use) => product.uses?.includes(use));
  const inReach = products.filter(
    (product) => fitsUse(product) && !(chosen.inStock && product.soldOut),
  );
  const found = inReach.filter(({ price }) => isWithin(price, chosen.price));
  if (order !== "ours") {
    const way = order === "cheapest" ? 1 : -1;
    found.sort((a, b) => (a.price - b.price) * way);
  }
  const shown = found.slice(0, pageSize * pages);
  const left = found.length - shown.length;
  const nearest = found.length === 0 ? getNearest(inReach, chosen) : undefined;

  function change(next: Partial<ShopGridFilters>) {
    const all = { ...chosen, ...next };
    setOwnFilters(all);
    setPages(1);
    onFiltersChange?.(all);
  }

  /** For the buttons that go once they are pressed, so focus isn't lost. */
  function changeAndSay(next: Partial<ShopGridFilters>) {
    change(next);
    summary.current?.focus({ preventScroll: true });
  }

  function changeSort(next: ShopGridSort) {
    setOwnSort(next);
    onSortChange?.(next);
  }

  async function add(product: ShopGridProduct) {
    const { id } = product;
    setNotAdded(undefined);
    try {
      const result = onAdd?.(product);
      if (result instanceof Promise) {
        setAdding((all) => new Set(all).add(id));
        await result;
      }
      setOwnBag((all) => ({ ...all, [id]: (all[id] ?? 0) + 1 }));
    } catch {
      setNotAdded(id);
    } finally {
      setAdding((all) => new Set([...all].filter((each) => each !== id)));
    }
  }

  useLayoutEffect(() => {
    if (!firstNew.current) return;
    const card = [...(list.current?.children ?? [])].find(
      (each) => (each as HTMLElement).dataset.id === firstNew.current,
    );
    firstNew.current = undefined;
    card?.querySelector<HTMLElement>("a, button")?.focus();
  }, [pages]);

  const say = getWords(chosen, uses, range, money.format, locale);
  const countText = loading
    ? loadingText
    : found.length > 0
      ? (getCountText?.(found.length, chosen) ?? say.found(found.length))
      : (getEmptyText?.(chosen, nearest && money.format(nearest.price)) ??
        say.empty(nearest?.price));
  const filtered =
    chosen.uses.length > 0 || Boolean(chosen.price) || chosen.inStock;

  const sorting = (
    <Select
      label={sortLabel}
      options={(["ours", "cheapest", "dearest"] as const).map((value) => ({
        value,
        label: sortLabels[value],
      }))}
      value={order}
      onValueChange={(value) => changeSort((value ?? "ours") as ShopGridSort)}
    />
  );
  const prices = range.high > range.low && (
    <PriceRange
      getText={getPriceText}
      range={range}
      value={chosen.price}
      onChange={(price) => change({ price })}
      format={money.format}
    />
  );
  const stock = (
    <StockSwitch
      label={inStockLabel}
      checked={chosen.inStock}
      onChange={(inStock) => change({ inStock })}
    />
  );

  return (
    <section
      aria-labelledby={headingId}
      {...props}
      className={cn(
        "bg-background px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex items-end justify-between gap-8">
          <div className="min-w-0 lg:w-2/3">
            <Heading
              id={headingId}
              className="text-3xl leading-tight font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl"
            >
              {title}
            </Heading>
            {showFilters && uses.length > 0 && (
              <ChoiceChips
                multiple
                aria-labelledby={headingId}
                options={uses}
                value={chosen.uses}
                onValueChange={(next) => change({ uses: next })}
                className="mt-6 md:mt-8"
              />
            )}
          </div>
          {showFilters && (
            <div className="hidden w-48 shrink-0 md:block">{sorting}</div>
          )}
        </div>

        {showFilters && (
          <>
            <div className="mt-6 hidden items-end gap-x-12 gap-y-4 md:flex">
              {prices && <div className="w-72 lg:w-80">{prices}</div>}
              {stock}
            </div>
            <FilterDrawer
              label={moreFiltersLabel}
              closeLabel={closeLabel}
              doneLabel={doneLabel}
              summary={countText}
            >
              {sorting}
              {prices}
              {stock}
            </FilterDrawer>
          </>
        )}

        {failed ? (
          <div role="alert" className="mt-8 md:mt-10">
            <p className="text-lg text-pretty">{failedText}</p>
            {onRetry && (
              <Button variant="outline" onClick={onRetry} className="mt-4 h-11">
                {retryLabel}
              </Button>
            )}
          </div>
        ) : (
          <>
            <div
              className={cn(
                "flex flex-wrap items-center gap-x-4",
                showFilters ? "mt-4 min-h-11 md:mt-6" : "sr-only",
              )}
            >
              <p
                ref={summary}
                tabIndex={-1}
                role="status"
                className="rounded-sm text-base text-pretty tabular-nums focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:text-lg"
              >
                {countText}
              </p>
              {!loading &&
                (nearest ? (
                  <TextButton
                    onClick={() =>
                      changeAndSay({
                        price: widen(chosen.price, nearest.price, range),
                      })
                    }
                  >
                    {showNearestLabel}
                  </TextButton>
                ) : found.length === 0 &&
                  chosen.inStock &&
                  products.some(fitsUse) ? (
                  <TextButton onClick={() => changeAndSay({ inStock: false })}>
                    {showSoldOutLabel}
                  </TextButton>
                ) : (
                  filtered && (
                    <TextButton
                      onClick={() =>
                        changeAndSay({ ...noFilters, price: undefined })
                      }
                    >
                      {clearLabel}
                    </TextButton>
                  )
                ))}
            </div>

            <ul
              ref={list}
              aria-busy={loading || undefined}
              className={cn(
                "mt-4 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-12 xl:gap-x-8",
                columns === 4 && "lg:grid-cols-4",
              )}
            >
              {loading ? (
                Array.from({ length: Math.min(pageSize, 8) }, (_, index) => (
                  <Placeholder key={index} />
                ))
              ) : (
                <AnimatePresence initial={false}>
                  {shown.map((product) => (
                    <motion.li
                      key={product.id}
                      data-id={product.id}
                      // Cards that stay glide to their new place.
                      layout={reducedMotion ? false : "position"}
                      layoutDependency={shown.map(({ id }) => id).join(" ")}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.25, ease: [0.77, 0, 0.175, 1] }}
                      className="@container relative flex min-w-0 flex-col"
                    >
                      <Card
                        // One without a photo keeps the place of its own.
                        hasPhoto={products.some(({ image }) => image)}
                        product={product}
                        headingLevel={headingLevel}
                        price={money.format(product.price)}
                        canAdd={Boolean(onAdd)}
                        adding={adding.has(product.id)}
                        count={bag[product.id] ?? 0}
                        onAdd={() => add(product)}
                        addLabel={addLabel}
                        getInBagText={getInBagText}
                        getAddLabel={getAddLabel}
                        error={
                          notAdded === product.id ? addFailedText : undefined
                        }
                      />
                    </motion.li>
                  ))}
                </AnimatePresence>
              )}
            </ul>

            {!loading && left > 0 && (
              <Button
                variant="outline"
                size="lg"
                onClick={() => {
                  firstNew.current = found[shown.length].id;
                  setPages(pages + 1);
                }}
                className="mt-10 w-full md:mt-12 md:w-auto"
              >
                {getMoreLabel(Math.min(left, pageSize))}
              </Button>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function Card({
  product: { name, detail, href, image, soldOut },
  hasPhoto,
  headingLevel,
  price,
  canAdd,
  adding,
  count,
  onAdd,
  addLabel,
  getInBagText,
  getAddLabel,
  error,
}: {
  product: ShopGridProduct;
  hasPhoto: boolean;
  headingLevel: 1 | 2 | 3;
  price: string;
  canAdd: boolean;
  adding: boolean;
  count: number;
  onAdd: () => void;
  addLabel: string;
  getInBagText: (count: number) => string;
  getAddLabel: (name: string, count: number) => string;
  error?: string;
}) {
  const Heading = `h${headingLevel + 1}` as "h2" | "h3" | "h4";
  return (
    <>
      {hasPhoto && (
        <div className="relative mb-3 aspect-4/3 overflow-hidden rounded-xl bg-muted [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover">
          {image}
        </div>
      )}
      <Heading className="text-lg leading-snug font-semibold text-balance wrap-anywhere md:text-xl">
        {href ? (
          <a
            href={href}
            // The whole card leads there, apart from its button.
            className="rounded-sm underline-offset-4 outline-none after:absolute after:inset-0 after:rounded-xl hover:underline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
          >
            {name}
          </a>
        ) : (
          name
        )}
      </Heading>
      {detail && (
        <p className="mt-0.5 text-sm text-pretty wrap-anywhere text-muted-foreground md:text-base">
          {detail}
        </p>
      )}
      <div className="mt-auto flex flex-col gap-2 pt-2 @[15rem]:min-h-13 @[15rem]:flex-row @[15rem]:items-center @[15rem]:justify-between @[15rem]:gap-4">
        <p className="text-base font-medium wrap-anywhere tabular-nums md:text-lg">
          {price}
        </p>
        {soldOut ? (
          <p className="min-h-11 text-sm text-pretty text-muted-foreground @[15rem]:min-h-0 @[15rem]:max-w-40 @[15rem]:text-right">
            {soldOut}
          </p>
        ) : (
          canAdd && (
            <Button
              variant={count > 0 ? "secondary" : "outline"}
              loading={adding}
              onClick={onAdd}
              aria-label={getAddLabel(name, count)}
              className="relative z-10 h-11 w-full px-3 tabular-nums @[15rem]:w-auto"
            >
              <svg
                aria-hidden
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                className="size-4"
              >
                <path d="M8 3v10M3 8h10" />
              </svg>
              {count > 0 ? getInBagText(count) : addLabel}
            </Button>
          )
        )}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </>
  );
}

/** Takes the same room as a card, so nothing moves when the real ones come. */
function Placeholder() {
  return (
    <li aria-hidden className="@container flex flex-col">
      <span className="aspect-4/3 rounded-xl bg-muted" />
      <span className="mt-3 flex h-[1.375em] items-center text-lg md:text-xl">
        <span className="h-4 w-3/4 rounded-md bg-muted" />
      </span>
      <span className="mt-0.5 flex h-5 items-center md:h-6">
        <span className="h-3 w-1/2 rounded-md bg-muted" />
      </span>
      <span className="flex flex-col gap-2 pt-2 @[15rem]:flex-row @[15rem]:items-center @[15rem]:justify-between">
        <span className="flex h-6 items-center md:h-7">
          <span className="h-4 w-10 rounded-md bg-muted" />
        </span>
        <span className="h-11 rounded-lg bg-muted @[15rem]:w-20" />
      </span>
    </li>
  );
}

function PriceRange({
  getText,
  range,
  value,
  onChange,
  format,
}: {
  getText: (low: string, high: string) => string;
  range: Range;
  value: ShopGridFilters["price"];
  onChange: (value: ShopGridFilters["price"]) => void;
  format: (price: number) => string;
}) {
  const keep = (price: number) =>
    Math.min(Math.max(price, range.low), range.high);
  const [low, high] = value ?? [range.low, range.high];
  const now: [number, number] = [keep(low), keep(high)];
  return (
    <Slider
      label={
        <span className="tabular-nums">
          {getText(format(now[0]), format(now[1]))}
        </span>
      }
      min={range.low}
      max={range.high}
      step={range.step}
      value={now}
      showValue={false}
      format={format}
      onValueChange={([from, to]) =>
        onChange(from <= range.low && to >= range.high ? undefined : [from, to])
      }
    />
  );
}

function StockSwitch({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 text-base">
      <Switch checked={checked} onCheckedChange={onChange} />
      {label}
    </label>
  );
}

function TextButton({ onClick, children }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 cursor-pointer rounded-sm text-base font-semibold underline decoration-1 underline-offset-4 transition-opacity duration-(--duration) ease-(--ease) hover:decoration-2 focus-visible:outline-2 focus-visible:outline-ring active:opacity-70 motion-reduce:transition-none md:text-lg"
    >
      {children}
    </button>
  );
}

/** The phone's place for what a wide screen shows in a row. */
function FilterDrawer({
  label,
  closeLabel,
  doneLabel,
  summary,
  children,
}: {
  label: string;
  closeLabel: string;
  doneLabel: string;
  summary: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [instant, setInstant] = useState(false);

  // On a wide screen the same controls are on the page.
  useEffect(() => {
    const wide = matchMedia("(min-width: 48rem)");
    const close = () => wide.matches && setOpen(false);
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  return (
    <Drawer.Root
      open={open}
      onOpenChange={(next, { event }) => {
        setInstant(isFromKeyboard(event));
        setOpen(next);
      }}
      swipeDirection="down"
    >
      <Drawer.Trigger
        render={<Button variant="outline" className="mt-4 h-11 md:hidden" />}
      >
        {label}
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Backdrop
          className={cn(
            "dark fixed inset-0 z-50 bg-background/70 opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] [color-scheme:dark] data-ending-style:opacity-0 data-ending-style:duration-200 data-starting-style:opacity-0 data-swiping:duration-0 motion-reduce:duration-150",
            instant && "transition-none",
          )}
        />
        <Drawer.Viewport className="fixed inset-0 z-50 flex items-end overflow-clip">
          <Drawer.Popup
            onPointerDownCapture={() => {
              // Caught on its way out. It has to be open again before the
              // drag begins, a moment later, so that the finger gets hold.
              if (!open) flushSync(() => setOpen(true));
            }}
            className={cn(
              "flex max-h-[92svh] w-full [transform:translateY(var(--drawer-swipe-movement-y))] flex-col rounded-t-2xl bg-background text-foreground outline-none transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:[transform:translateY(100%)] data-ending-style:duration-200 data-starting-style:[transform:translateY(100%)] data-swiping:transition-none data-swiping:select-none motion-reduce:duration-150 motion-reduce:data-ending-style:[transform:none] motion-reduce:data-ending-style:opacity-0 motion-reduce:data-starting-style:[transform:none] motion-reduce:data-starting-style:opacity-0",
              instant && "transition-none",
            )}
          >
            <span
              aria-hidden
              className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-border"
            />
            <div className="flex shrink-0 items-center justify-between gap-4 px-4 py-2">
              <Drawer.Title className="min-w-0 text-xl font-semibold wrap-anywhere">
                {label}
              </Drawer.Title>
              <Drawer.Close
                render={
                  <IconButton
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
            <Drawer.Content className="min-h-0 space-y-6 overflow-y-auto overscroll-contain px-4 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              {children}
              <p aria-live="polite" className="text-base text-pretty">
                {summary}
              </p>
              <Drawer.Close render={<Button size="lg" className="w-full" />}>
                {doneLabel}
              </Drawer.Close>
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

type Range = { low: number; high: number; step: number };

/** Round numbers around the cheapest and the dearest. */
function getRange(products: readonly ShopGridProduct[], unit: number): Range {
  if (products.length === 0) return { low: 0, high: 0, step: unit };
  const prices = products.map(({ price }) => price);
  const [low, high] = [Math.min(...prices), Math.max(...prices)];
  const round = unit * 10;
  return {
    low: Math.floor(low / round) * round,
    high: Math.ceil(high / round) * round,
    step: unit,
  };
}

function isWithin(price: number, range: ShopGridFilters["price"]) {
  return !range || (price >= range[0] && price <= range[1]);
}

function getNearest(
  products: readonly ShopGridProduct[],
  { price }: ShopGridFilters,
) {
  if (!price) return;
  const getGap = (product: ShopGridProduct) =>
    Math.max(price[0] - product.price, product.price - price[1]);
  return products.toSorted((a, b) => getGap(a) - getGap(b)).at(0);
}

/** The same range, stretched just far enough for this price. */
function widen(
  range: ShopGridFilters["price"],
  price: number,
  { low, high, step }: Range,
): ShopGridFilters["price"] {
  const from = Math.min(range?.[0] ?? low, Math.floor(price / step) * step);
  const to = Math.max(range?.[1] ?? high, Math.ceil(price / step) * step);
  return from <= low && to >= high ? undefined : [from, to];
}

/** Prices are whole numbers of the smallest unit. This one writes them out. */
function getMoney(currency: string, locale: string) {
  const number = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    trailingZeroDisplay: "stripIfInteger",
  });
  const unit = 10 ** (number.resolvedOptions().maximumFractionDigits ?? 2);
  return { unit, format: (price: number) => number.format(price / unit) };
}

/** Says what is on and off as a person would. */
function getWords(
  { uses, price, inStock }: ShopGridFilters,
  labels: readonly { value: string; label: string }[],
  { low, high }: Range,
  format: (price: number) => string,
  locale: string,
) {
  const names = labels
    .filter(({ value }) => uses.includes(value))
    .map(({ label }) => label.toLocaleLowerCase(locale));
  const what =
    names.length > 0
      ? ` for ${new Intl.ListFormat("en", { type: "disjunction" }).format(names)}`
      : "";
  const [from, to] = price ? price.map(format) : [];
  const open = {
    from: price && price[0] <= low,
    to: price && price[1] >= high,
  };
  const stock = inStock ? ", in stock" : "";

  return {
    found(count: number) {
      const cost = !price
        ? ""
        : open.from
          ? `, up to ${to}`
          : open.to
            ? `, from ${from}`
            : `, ${from} to ${to}`;
      return `${count} ${count === 1 ? "thing" : "things"}${what}${cost}${stock}`;
    },
    empty(nearest?: number) {
      const cost = !price
        ? ""
        : open.from
          ? ` under ${to}`
          : open.to
            ? ` over ${from}`
            : ` between ${from} and ${to}`;
      const nothing = `Nothing${what}`;
      if (nearest !== undefined) {
        return `${nothing}${cost}${inStock ? " in stock" : ""}. The nearest is ${format(nearest)}.`;
      }
      return inStock ? `${nothing} in stock.` : `${nothing} yet.`;
    },
  };
}

/** A press of a key opens at once. Its click has no pointer behind it. */
function isFromKeyboard(event: Event | undefined) {
  return (
    event instanceof KeyboardEvent ||
    (event instanceof MouseEvent && event.detail === 0)
  );
}
