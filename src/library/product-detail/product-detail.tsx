"use client";

import {
  Children,
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/library/button/button";
import { ChoiceChips } from "@/library/choice-chips/choice-chips";
import { CountUp } from "@/library/count-up/count-up";
import { NumberStepper } from "@/library/number-stepper/number-stepper";
import { TextField } from "@/library/text-field/text-field";

export type ProductDetailSize = {
  value: string;
  /** Such as "14 cm". */
  label: string;
  /** In the currency's smallest unit: 2600 is £26. */
  price: number;
  /** Stands under the drawing. Compare it with something people know. */
  note?: ReactNode;
  /** How wide it is in centimetres, for the drawing. */
  across?: number;
  /** Says so in words: "Sold out. Next firing 14 May." It stays in the list. */
  soldOut?: string;
};

export type ProductDetailShape = {
  /** The side view as an SVG path. The middle is at x 0 and it stands on y 0. */
  path: string;
  /** How wide and how tall the path is, in its own units. */
  width: number;
  height: number;
};

export type ProductDetailThing = ProductDetailShape & {
  /** How wide it really is, in centimetres. */
  across: number;
  /** Written on it, so nobody has to guess. */
  label?: string;
};

const soupCan: ProductDetailThing = {
  // The lid and the foot stick out a little, as they do on a tin.
  path: "M-37-110H37V-105H35V-5H37V0H-37V-5H-35V-105H-37ZM-35-105H35M-35-5H35M-35-86H35M-35-24H35",
  width: 74,
  height: 110,
  across: 7.4,
  label: "Soup",
};

export interface ProductDetailProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  /** The product's name. Without `productId`, another name is another product. */
  title: ReactNode;
  /** What tells this product from the others, such as its number in the shop. Another one starts the size, the number and the photo over. Without it the title does, so pass it when the title can change for the same product, such as "Bowl, 5 left". */
  productId?: string;
  headingLevel?: 1 | 2;
  /** One sentence under the name. */
  headline?: ReactNode;
  /** Up to four `<img>` or `next/image`. They are cropped to 4:3. Without any, the text moves to the start. */
  images: readonly ReactNode[];
  /** With one there is nothing to pick. */
  sizes: readonly ProductDetailSize[];
  /** The size, when the parent keeps it. Null means none yet. */
  size?: string | null;
  /** Without one, nothing is picked for people when the prices differ. */
  defaultSize?: string;
  onSizeChange?: (size: string) => void;
  /** The side view, drawn to scale. Sizes need `across` for it. */
  drawing?: ProductDetailShape;
  /** What stands beside it, for scale. A tin of soup unless you say otherwise. */
  beside?: ProductDetailThing;
  /** What people ask before they buy, a sentence each. */
  facts?: readonly ReactNode[];
  /** Return a promise to show that it's on its way. */
  onAdd?: (choice: { size: string; quantity: number }) => unknown;
  /** The most of one size in one order. */
  max?: number;
  /** How many of each size are in the bag, when the parent keeps it. What is taken out can be added again. */
  inBag?: Readonly<Record<string, number>>;
  /** Called with an address when everything is sold out. Without this and `action` there is no field. */
  onNotify?: (email: string) => unknown;
  /** The address the form posts to. A server action can't be passed here. It gets `email`, so asking also works before the scripts load or without them. Without `onNotify` it always goes there. Without `action`, the button waits for the scripts. */
  action?: string;
  /** Where scripts are off and there is no `action`: how else to ask, such as an address to write to. */
  noScript?: ReactNode;
  currency?: string;
  /** The language prices are written for. */
  locale?: string;
  sizeLabel?: string;
  /** When Add is pressed with no size picked. */
  sizeMissingText?: string;
  quantityLabel?: string;
  addLabel?: string;
  getAddedText?: (count: number) => string;
  addFailedText?: string;
  getMaxText?: (max: number) => string;
  /** While no size is picked and the prices differ. */
  getRangeText?: (low: string, high: string) => string;
  /** The price of several, in the bar on a phone. */
  getTotalText?: (quantity: number, total: string) => string;
  /** The bar's button while no size is picked. */
  pickSizeLabel?: string;
  notifyLabel?: string;
  emailLabel?: string;
  emailErrorText?: string;
  notifyFailedText?: string;
  getNotifiedText?: (email: string) => ReactNode;
  getPhotoText?: (index: number, count: number) => string;
  nextPhotoLabel?: string;
}

const subscribeToNothing = () => () => {};

export function ProductDetail({ productId, ...props }: ProductDetailProps) {
  // What someone picked was for the product before. A name that can't be read
  // is told apart by its sizes.
  const product =
    productId ||
    getText(props.title) ||
    props.sizes.map(({ value }) => value).join();
  return <Product key={product} {...props} />;
}

function Product({
  title,
  headingLevel = 1,
  headline,
  images,
  sizes,
  size,
  defaultSize,
  onSizeChange,
  drawing,
  beside = soupCan,
  facts = [],
  onAdd,
  max = 12,
  inBag: givenInBag,
  onNotify,
  action,
  noScript,
  currency = "GBP",
  locale = "en-GB",
  sizeLabel = "Size",
  sizeMissingText = "Pick a size first.",
  quantityLabel = "How many",
  addLabel = "Add to the bag",
  getAddedText = (count) => `In the bag, ${count}`,
  addFailedText = "That didn’t go in. Try again.",
  getMaxText = (most) => `${most} is the most we can pack in one box.`,
  getRangeText = (low, high) => `${low} to ${high}`,
  getTotalText = (quantity, total) =>
    quantity > 1 ? `${quantity} for ${total}` : total,
  pickSizeLabel = "Pick a size",
  notifyLabel = "Email me when it’s back",
  emailLabel = "Email",
  emailErrorText = "Write it like nell@post.example.",
  notifyFailedText = "That didn’t send. Try again.",
  getNotifiedText = (email) => `We’ll write to ${email}.`,
  getPhotoText = (index, count) => `${index} of ${count}`,
  nextPhotoLabel = "next photo",
  className,
  ...props
}: Omit<ProductDetailProps, "productId">) {
  const Heading = `h${headingLevel}` as const;
  const headingId = useId();
  const [ownSize, setOwnSize] = useState(
    () => defaultSize ?? getObviousSize(sizes),
  );
  const [quantity, setQuantity] = useState<number | null>(1);
  /** How many of each size went in from here. */
  const [ownBag, setOwnBag] = useState<Record<string, number>>({});
  /** The size that was just added, until something changes. */
  const [added, setAdded] = useState<string>();
  const [adding, setAdding] = useState(false);
  const [problem, setProblem] = useState<"size" | "failed">();
  const [away, setAway] = useState(false);
  const picker = useRef<HTMLFieldSetElement>(null);
  const addArea = useRef<HTMLDivElement>(null);

  const chosen = sizes.find(
    ({ value }) => value === (size === undefined ? ownSize : size),
  );
  const allSoldOut = sizes.every(({ soldOut }) => soldOut);
  const canBuy = Boolean(onAdd) && !allSoldOut;
  const money = getMoney(currency, locale);
  const bag = givenInBag ?? ownBag;
  const inBag = chosen ? (bag[chosen.value] ?? 0) : 0;
  const room = Math.max(max - inBag, 0);
  const amount = Math.min(quantity ?? 1, Math.max(room, 1));
  const prices = sizes.map(({ price }) => price);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const someSoldOut = sizes.filter(({ soldOut }) => soldOut);

  // "In the bag" has been read by then, and the button is needed again.
  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(undefined), 4000);
    return () => clearTimeout(timer);
  }, [added]);

  useEffect(() => {
    const area = addArea.current;
    if (!canBuy || !area) return;
    const observer = new IntersectionObserver((entries) =>
      setAway(!entries[entries.length - 1].isIntersecting),
    );
    observer.observe(area);
    return () => observer.disconnect();
  }, [canBuy]);

  function pick(next: string) {
    setOwnSize(next);
    setProblem(undefined);
    setAdded(undefined);
    onSizeChange?.(next);
  }

  function askForSize() {
    const first = picker.current?.querySelector<HTMLInputElement>(
      "input:not(:disabled)",
    );
    picker.current?.scrollIntoView({ block: "center" });
    first?.focus({ preventScroll: true });
  }

  async function add() {
    if (adding) return;
    if (!chosen) {
      setProblem("size");
      askForSize();
      return;
    }
    if (chosen.soldOut || room === 0) return;
    const { value } = chosen;
    setProblem(undefined);
    setAdded(undefined);
    try {
      const result = onAdd?.({ size: value, quantity: amount });
      if (result instanceof Promise) {
        setAdding(true);
        await result;
      }
      setOwnBag((all) => ({ ...all, [value]: (all[value] ?? 0) + amount }));
      setAdded(value);
      setQuantity(1);
    } catch {
      setProblem("failed");
    } finally {
      setAdding(false);
    }
  }

  // Another size may have been picked while the first was on its way.
  const justAdded = Boolean(chosen) && added === chosen?.value;
  // With no room left it keeps saying what is in there. Turning it off would
  // take the focus from someone who has just pressed it.
  const label =
    inBag > 0 && (justAdded || room === 0) ? getAddedText(inBag) : addLabel;
  const blocked = Boolean(chosen?.soldOut);

  return (
    <section
      aria-labelledby={headingId}
      {...props}
      className={cn(
        "bg-background px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        // The bar covers this much at the very end.
        canBuy && "max-md:pb-24",
        className,
      )}
    >
      <div className="mx-auto grid w-full max-w-7xl gap-8 md:grid-cols-12 md:gap-x-6 xl:gap-x-8">
        {images.length > 0 && (
          <Photos
            images={images}
            getPhotoText={getPhotoText}
            nextLabel={nextPhotoLabel}
            className="min-w-0 md:col-span-6 lg:col-span-7"
          />
        )}

        <div
          className={cn(
            "min-w-0",
            images.length > 0
              ? "md:col-span-6 lg:col-span-5 xl:col-span-4 xl:col-start-9"
              : "md:col-span-8 lg:col-span-6",
          )}
        >
          <div className="lg:[@media(min-height:60rem)]:sticky lg:[@media(min-height:60rem)]:top-8">
            <Heading
              id={headingId}
              className="text-3xl leading-tight font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl"
            >
              {title}
            </Heading>
            {headline && (
              <p className="mt-3 text-lg text-pretty wrap-anywhere md:mt-4 xl:text-xl">
                {headline}
              </p>
            )}
            <p className="mt-4 text-2xl font-medium wrap-anywhere tabular-nums">
              {chosen || low === high ? (
                <CountUp
                  value={(chosen?.price ?? low) / money.unit}
                  from={(chosen?.price ?? low) / money.unit}
                  decimals={
                    (chosen?.price ?? low) % money.unit === 0
                      ? 0
                      : money.decimals
                  }
                  duration={250}
                  locale={locale}
                  format={{ style: "currency", currency }}
                />
              ) : (
                getRangeText(money.format(low), money.format(high))
              )}
            </p>

            {sizes.length > 1 && (
              <ChoiceChips
                ref={picker}
                label={sizeLabel}
                options={sizes.map(
                  ({ value, label: name, price, soldOut }) => ({
                    value,
                    label:
                      low === high ? name : `${name}, ${money.format(price)}`,
                    disabled: Boolean(soldOut),
                  }),
                )}
                value={chosen ? [chosen.value] : []}
                onValueChange={([next]) => pick(next)}
                error={problem === "size" ? sizeMissingText : undefined}
                hint={
                  !allSoldOut &&
                  someSoldOut.length > 0 &&
                  someSoldOut
                    .map(({ label: name, soldOut }) => `${name}: ${soldOut}`)
                    .join(" ")
                }
                className="mt-6"
              />
            )}

            {drawing && (
              <Drawing
                shape={drawing}
                beside={beside}
                sizes={sizes}
                chosen={chosen}
                locale={locale}
              />
            )}
            {!allSoldOut && sizes.some(({ note }) => note) && (
              // Keeps a line free, so picking a size doesn't push Add away.
              <p className="mt-3 min-h-6 text-base text-pretty wrap-anywhere">
                {chosen?.note}
              </p>
            )}

            {canBuy && (
              <div className="mt-6">
                <NumberStepper
                  label={quantityLabel}
                  min={1}
                  max={Math.max(room, 1)}
                  value={room === 0 ? 1 : quantity && Math.min(quantity, room)}
                  onValueChange={(next) => {
                    setQuantity(next);
                    setAdded(undefined);
                  }}
                  onBlur={() => setQuantity((now) => now ?? 1)}
                  disabled={room === 0}
                  hint={
                    chosen && amount + inBag >= max
                      ? getMaxText(max)
                      : undefined
                  }
                />
                <div ref={addArea} className="mt-4">
                  <Button
                    size="lg"
                    loading={adding}
                    disabled={blocked}
                    onClick={add}
                    className="w-full tabular-nums"
                  >
                    {label}
                  </Button>
                </div>
                <p role="status" className="text-sm">
                  {problem === "failed" && (
                    <span className="mt-2 block text-destructive">
                      {addFailedText}
                    </span>
                  )}
                  <span className="sr-only">
                    {justAdded && inBag > 0 && getAddedText(inBag)}
                  </span>
                </p>
              </div>
            )}

            {allSoldOut && (
              <Notify
                soldOut={sizes[0]?.soldOut}
                onNotify={onNotify}
                action={action}
                noScript={noScript}
                label={notifyLabel}
                emailLabel={emailLabel}
                emailErrorText={emailErrorText}
                failedText={notifyFailedText}
                getDoneText={getNotifiedText}
              />
            )}

            {facts.length > 0 && (
              <ul className="mt-8 space-y-2 text-base text-pretty wrap-anywhere">
                {facts.map((fact, index) => (
                  <li key={index}>{fact}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* No taller than nothing, so it takes no room at the end. It stays with
          this section and leaves with it. */}
      {canBuy && (
        <div className="sticky bottom-0 z-10 -mx-4 h-0 md:hidden">
          <div
            inert={!away}
            className={cn(
              "absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 border-t border-border bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-card-foreground transition-[translate,opacity,visibility] duration-(--duration) ease-(--ease) motion-reduce:translate-y-0 motion-reduce:duration-150",
              !away && "invisible translate-y-full opacity-0",
            )}
          >
            <p className="min-w-0 text-lg font-semibold wrap-anywhere tabular-nums">
              {chosen
                ? getTotalText(amount, money.format(chosen.price * amount))
                : low === high
                  ? money.format(low)
                  : getRangeText(money.format(low), money.format(high))}
            </p>
            <Button
              size="lg"
              loading={adding}
              disabled={blocked}
              onClick={chosen ? add : askForSize}
              className="shrink-0 px-5 tabular-nums"
            >
              {chosen ? label : pickSizeLabel}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

/** Side by side to swipe on a phone, under each other on anything wider. */
function Photos({
  images,
  getPhotoText,
  nextLabel,
  className,
}: {
  images: readonly ReactNode[];
  getPhotoText: (index: number, count: number) => string;
  nextLabel: string;
  className: string;
}) {
  const strip = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);

  function showNext() {
    const element = strip.current;
    if (!element) return;
    const next = (index + 1) % images.length;
    // Not scrollIntoView, which would move the page as well.
    const photo = element.children[next] as HTMLElement;
    const first = element.children[0] as HTMLElement;
    element.scrollTo({
      left: photo.offsetLeft - first.offsetLeft,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }

  return (
    <div className={className}>
      <ul
        ref={strip}
        onScroll={({ currentTarget: { scrollLeft, clientWidth } }) =>
          // Counts down from 0 in right-to-left pages.
          setIndex(Math.round(Math.abs(scrollLeft) / Math.max(clientWidth, 1)))
        }
        className="flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto overscroll-x-contain rounded-xl md:flex-col md:gap-6 md:overflow-visible md:rounded-none xl:gap-8"
      >
        {images.map((image, place) => (
          <li
            key={place}
            className="relative aspect-4/3 w-full shrink-0 snap-center overflow-hidden rounded-xl bg-muted [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover"
          >
            {image}
          </li>
        ))}
      </ul>
      {images.length > 1 && (
        <button
          type="button"
          onClick={showNext}
          className="-mb-3 flex min-h-11 cursor-pointer items-center gap-1 rounded-lg text-base tabular-nums focus-visible:outline-2 focus-visible:outline-ring md:hidden"
        >
          {getPhotoText(index + 1, images.length)}
          <span className="sr-only">, {nextLabel}</span>
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4 rtl:-scale-x-100"
          >
            <path d="m6 4 4 4-4 4" />
          </svg>
        </button>
      )}
    </div>
  );
}

/** A millimetre is one unit, so everything is drawn to the same scale. */
function Drawing({
  shape,
  beside,
  sizes,
  chosen,
  locale,
}: {
  shape: ProductDetailShape;
  beside: ProductDetailThing;
  sizes: readonly ProductDetailSize[];
  chosen?: ProductDetailSize;
  locale: string;
}) {
  const drawn = sizes.filter(({ across }) => across);
  if (drawn.length === 0) return null;
  const widest = Math.max(...drawn.map(({ across = 0 }) => across)) * 10;
  const thing = {
    scale: (beside.across * 10) / beside.width,
    width: beside.across * 10,
  };
  const top = Math.max(
    (widest / shape.width) * shape.height,
    thing.scale * beside.height,
  );
  const gap = 24;
  const width = thing.width + gap + widest;
  const middle = thing.width + gap + widest / 2;
  const getScale = (size: ProductDetailSize) =>
    ((size.across ?? 0) * 10) / shape.width;
  const labels = (chosen?.across ? [chosen] : drawn).map(({ label }) => label);
  const label = new Intl.ListFormat(locale, { type: "disjunction" }).format(
    labels,
  );
  const line = {
    fill: "none",
    strokeWidth: 1.75,
    strokeLinejoin: "round",
    vectorEffect: "non-scaling-stroke",
  } as const;

  return (
    <svg
      aria-hidden
      viewBox={`-2 ${-top - 2} ${width + 4} ${top + 26}`}
      className="mt-6 block w-full max-w-md overflow-visible"
    >
      <path
        d={`M-2 0H${width + 2}`}
        {...line}
        className="stroke-muted-foreground"
      />
      <g transform={`translate(${thing.width / 2} 0)`}>
        <path
          {...line}
          d={beside.path}
          transform={`scale(${thing.scale})`}
          className="stroke-muted-foreground"
        />
        {beside.label && (
          <text
            y={(-thing.scale * beside.height) / 2}
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-foreground text-[15px] font-semibold"
          >
            {beside.label}
          </text>
        )}
      </g>
      <g transform={`translate(${middle} 0)`}>
        {/* Grows and shrinks from where it stands. */}
        <path
          {...line}
          d={shape.path}
          strokeWidth={2.25}
          style={{
            transform: `scale(${getScale(chosen?.across ? chosen : drawn[0])})`,
          }}
          className={cn(
            "fill-card stroke-foreground transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-[opacity] motion-reduce:duration-150",
            !chosen?.across && "opacity-0",
          )}
        />
        {/* The other sizes stay as an outline to compare with. */}
        {drawn.map((size) => (
          <path
            key={size.value}
            {...line}
            d={shape.path}
            transform={`scale(${getScale(size)})`}
            strokeWidth={1.25}
            className={cn(
              "stroke-muted-foreground transition-opacity duration-300 ease-(--ease) motion-reduce:duration-150",
              size === chosen && "opacity-0",
            )}
          />
        ))}
        <text
          y={19}
          textAnchor="middle"
          className="fill-foreground text-[14px] font-medium"
        >
          {label}
        </text>
      </g>
    </svg>
  );
}

/** Takes the place of the button when nothing is left. */
function Notify({
  soldOut,
  onNotify,
  action,
  noScript,
  label,
  emailLabel,
  emailErrorText,
  failedText,
  getDoneText,
}: {
  soldOut?: string;
  onNotify?: (email: string) => unknown;
  action?: string;
  noScript?: ReactNode;
  label: string;
  emailLabel: string;
  emailErrorText: string;
  failedText: string;
  getDoneText: (email: string) => ReactNode;
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [status, setStatus] = useState<"open" | "sending" | "done">("open");
  const done = useRef<HTMLParagraphElement>(null);
  const field = useRef<HTMLInputElement>(null);
  /** False in the server's HTML, and until the scripts have taken over. */
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  // What was typed before the scripts came is in the field, but not here.
  useLayoutEffect(() => {
    if (field.current?.value) setEmail(field.current.value);
  }, []);

  useEffect(() => {
    // The button that had the focus is gone.
    if (status === "done") done.current?.focus();
  }, [status]);

  async function send(event: FormEvent<HTMLFormElement>) {
    const address = email.trim();
    const isRight = /^\S+@\S+\.\S+$/.test(address);
    // Nobody here takes it, so the browser sends it to `action`.
    if (isRight && action && !onNotify) return;
    event.preventDefault();
    if (status === "sending") return;
    if (!isRight) {
      setError(emailErrorText);
      field.current?.focus();
      return;
    }
    setError(undefined);
    setStatus("sending");
    try {
      await onNotify?.(address);
      setEmail(address);
      setStatus("done");
    } catch {
      setError(failedText);
      setStatus("open");
    }
  }

  return (
    <div className="mt-6">
      <p className="text-lg font-semibold text-pretty">{soldOut}</p>
      {status === "done" ? (
        <p
          ref={done}
          tabIndex={-1}
          role="status"
          className="mt-2 rounded-sm text-base wrap-anywhere outline-none"
        >
          {getDoneText(email)}
        </p>
      ) : (
        (onNotify || action) && (
          <form
            method="post"
            action={action}
            // The browser checks it until the scripts can.
            noValidate={ready}
            onSubmit={send}
            className="mt-4"
          >
            <TextField
              ref={field}
              label={emailLabel}
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError(undefined);
              }}
              readOnly={status === "sending"}
              error={error}
            />
            <Button
              type="submit"
              size="lg"
              loading={status === "sending"}
              // Without an `action` a press would only reload the page. The wait
              // until the scripts are here is short, and it doesn't show.
              disabled={!ready && !action}
              className="mt-4 w-full disabled:cursor-pointer disabled:opacity-100"
            >
              {label}
            </Button>
            {!action && noScript && (
              <noscript>
                <div className="mt-4 text-base text-pretty wrap-anywhere">
                  {noScript}
                </div>
              </noscript>
            )}
          </form>
        )
      )}
    </div>
  );
}

/** The words in a name, whatever they are wrapped in. */
function getText(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) =>
      isValidElement<{ children?: ReactNode }>(child)
        ? getText(child.props.children)
        : String(child),
    )
    .join("");
}

/** The only one, or the first that is left when they all cost the same. */
function getObviousSize(sizes: readonly ProductDetailSize[]) {
  const samePrice = sizes.every(({ price }) => price === sizes[0].price);
  if (!samePrice) return;
  return (sizes.find(({ soldOut }) => !soldOut) ?? sizes[0])?.value;
}

/** Prices are whole numbers of the smallest unit. This one writes them out. */
function getMoney(currency: string, locale: string) {
  const number = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    trailingZeroDisplay: "stripIfInteger",
  });
  const decimals = number.resolvedOptions().maximumFractionDigits ?? 2;
  const unit = 10 ** decimals;
  return {
    unit,
    decimals,
    format: (price: number) => number.format(price / unit),
  };
}
