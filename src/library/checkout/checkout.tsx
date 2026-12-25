"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ElementType,
  type FocusEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { Button, getButtonClass } from "@/library/button/button";
import { Checkbox } from "@/library/checkbox/checkbox";
import { CountUp } from "@/library/count-up/count-up";
import { RadioGroup } from "@/library/radio-group/radio-group";
import { Select } from "@/library/select/select";
import { TextField } from "@/library/text-field/text-field";

export type CheckoutItem = {
  id: string;
  name: string;
  /** Such as the size. */
  detail?: ReactNode;
  /** For one, in the currency's smallest unit: 2600 is £26. */
  price: number;
  /** What one cost in the bag, if that has changed. */
  was?: number;
  /** How many they get. 0 when it sold out on the way here. */
  quantity: number;
  /** How many were in the bag, if there are fewer now. */
  wanted?: number;
  /** An `<img>` or `next/image`. It is cropped to a square. */
  image?: ReactNode;
};

export type CheckoutDelivery = {
  value: string;
  /** When it leaves or arrives, such as "Thursday’s post". */
  label: string;
  detail?: ReactNode;
  /** 0 is free. */
  price: number;
};

export type CheckoutAddress = {
  name: string;
  street: string;
  /** A flat or a building. Often empty. */
  extra: string;
  town: string;
  postcode: string;
  country: string;
};

export type CheckoutOrder = {
  /** Stays the same until you answer that nothing was taken. Let your server take one payment for each key. */
  key: string;
  email: string;
  phone: string;
  address: CheckoutAddress;
  /** Only when the card has another address. */
  billing?: CheckoutAddress;
  delivery: string;
  /** Whether the slip in the box shows prices. */
  hidePrices: boolean;
  /** What the button said. Compare it with your own sum before you take it. */
  total: number;
};

/** What went wrong. Each of these says that nothing was taken. */
export type CheckoutProblem =
  | { problem: "refused"; text?: string }
  | { problem: "address"; text: string; streets?: readonly string[] }
  | { problem: "changed" };

const english = {
  where: "Where’s it going?",
  how: "How soon?",
  card: "And the card",
  email: "Email",
  name: "Name",
  street: "Address",
  extra: "Flat or building, if there is one",
  town: "Town",
  postcode: "Postcode",
  country: "Country",
  phone: "Phone, if you like",
  phoneHint: "For the driver, if your door is hard to find.",
  noEmail: "We need an email for the receipt.",
  wrongEmail: "That email isn’t finished. It needs an @ and an ending.",
  noName: "Whose name goes on the parcel?",
  noStreet: "Which house, and which street?",
  noTown: "Which town?",
  noPostcode: "The post needs a postcode.",
  wrongPostcode: "That postcode doesn’t look right.",
  hidePrices: "Leave the prices out",
  hidePricesHint: "For a present.",
  otherAddress: "The card has a different address",
  bill: "What you’re paying for",
  delivery: "Delivery",
  free: "free",
  total: "Total",
  pay: "Pay",
  paying: "Paying. Keep this page open.",
  paid: "Paid",
  refused: "Your bank said no. Nothing was taken.",
  changed: "Something changed on the way here. Nothing was taken.",
  noAnswer:
    "We didn’t hear back, so we can’t say if it was paid. Press again. You won’t pay twice.",
  empty: "There’s nothing to pay for yet.",
};

export type CheckoutTexts = typeof english & {
  getCount: (count: number) => string;
  getEach: (price: string) => string;
  getNewPrice: (name: string, now: string, was: string) => string;
  getFewer: (name: string, now: number, wanted: number) => string;
  getGone: (name: string) => string;
  getTax: (amount: string) => string;
};

const defaults: CheckoutTexts = {
  ...english,
  getCount: (count) => `${count} ${count === 1 ? "thing" : "things"}`,
  getEach: (price) => `${price} each`,
  getNewPrice: (name, now, was) => `${name}: now ${now}, it was ${was}.`,
  getFewer: (name, now, wanted) =>
    `${name}: we have ${now}, you wanted ${wanted}.`,
  getGone: (name) => `${name}: the last one is gone, so it’s off the list.`,
  getTax: (amount) => `${amount} of that is VAT.`,
};

export interface CheckoutProps {
  /** What's in the bag. After a "changed" answer, pass the new prices and numbers. */
  items: readonly CheckoutItem[];
  /** The ways to send it, the usual one first. */
  deliveries: readonly CheckoutDelivery[];
  defaultDelivery?: string;
  /** More lines of the bill. One that takes something off is below zero. */
  lines?: readonly { label: string; amount: number }[];
  /** The part of the price that is tax: 0.2 for 20%. Without it, tax isn't mentioned. */
  taxRate?: number;
  /** Where you send to, the usual one first. The values are two-letter codes. */
  countries: readonly { value: string; label: string }[];
  /** For places with other ways to send, or other prices. */
  onCountryChange?: (country: string) => void;
  /** Your payment service's own fields. A card number never passes through this section. */
  payment: ReactNode;
  /** Takes the payment and goes on to the next page. Return a problem when nothing was taken, and throw when you can't tell. */
  onPay: (
    order: CheckoutOrder,
  ) => void | CheckoutProblem | Promise<void | CheckoutProblem>;
  /** The address the form posts to. A server action can't be passed here. It gets every field by its name, so it also works before the scripts load or without them. `total` is what the button said, with the first way to send it, so show the real sum before you take it. Without `action`, the button waits for the scripts. */
  action?: string;
  /** Where scripts are off and there is no `action`: how else to reach you, such as an address to write to. */
  noScript?: ReactNode;
  /** What you know already, for someone who has been here before. */
  defaultValues?: Partial<CheckoutAddress & { email: string; phone: string }>;
  /** Shows the parcel label that fills in as they type. */
  showLabel?: boolean;
  /** A small drawing for the stamp on the label. */
  stamp?: ReactNode;
  /** Where an empty bag leads. */
  emptyAction?: { label: ReactNode; href: string };
  /** The level of the three headings. */
  headingLevel?: 1 | 2 | 3;
  currency?: string;
  /** The language prices are written for. */
  locale?: string;
  /** Any of the words, to change or translate them. */
  texts?: Partial<CheckoutTexts>;
  /** Used for the link of an empty bag, such as `Link` from `next/link`. */
  linkComponent?: ElementType;
  className?: string;
}

type Failure = CheckoutProblem | { problem: "no answer" };

const subscribeToNothing = () => () => {};

export function Checkout({
  items,
  deliveries,
  defaultDelivery,
  lines = [],
  taxRate,
  countries,
  onCountryChange,
  payment,
  onPay,
  action,
  noScript,
  defaultValues,
  showLabel = true,
  stamp,
  emptyAction,
  headingLevel = 2,
  currency = "GBP",
  locale = "en-GB",
  texts,
  linkComponent: Link = "a",
  className,
}: CheckoutProps) {
  const Heading = `h${headingLevel}` as const;
  const id = useId();
  const words = { ...defaults, ...texts };
  const [values, setValues] = useState<Record<string, string>>(() => ({
    country: countries[0]?.value ?? "",
    "billing-country": countries[0]?.value ?? "",
    ...defaultValues,
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [picked, setPicked] = useState(defaultDelivery);
  const [hidePrices, setHidePrices] = useState(false);
  const [otherAddress, setOtherAddress] = useState(false);
  const [status, setStatus] = useState<"open" | "paying" | "paid">("open");
  const [failure, setFailure] = useState<Failure>();
  const form = useRef<HTMLFormElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const emptyLine = useRef<HTMLParagraphElement>(null);
  const isBusy = useRef(false);
  const isPressing = useRef(false);
  const key = useRef("");
  /** False in the server's HTML, and until the scripts have taken over. */
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  const needed = getNeeded(ready);

  const money = getMoney(currency, locale);
  const bought = items.filter(({ quantity }) => quantity > 0);
  const isEmpty = bought.length === 0;
  const delivery =
    deliveries.find(({ value }) => value === picked) ?? deliveries[0];
  const total =
    bought.reduce((sum, { price, quantity }) => sum + price * quantity, 0) +
    lines.reduce((sum, { amount }) => sum + amount, 0) +
    (delivery?.price ?? 0);
  const changes = items.flatMap(({ name, price, was, quantity, wanted }) => {
    if (quantity === 0) return words.getGone(name);
    const said = [];
    if (wanted !== undefined && wanted > quantity) {
      said.push(words.getFewer(name, quantity, wanted));
    }
    if (was !== undefined && was !== price) {
      said.push(words.getNewPrice(name, money.short(price), money.short(was)));
    }
    return said;
  });

  // The last thing sold out while paying. The button that had focus is gone.
  const wasEmpty = useRef(isEmpty);
  useEffect(() => {
    if (isEmpty && !wasEmpty.current) emptyLine.current?.focus();
    wasEmpty.current = isEmpty;
  }, [isEmpty]);

  const names = [
    "email",
    ...addressNames,
    ...(otherAddress ? addressNames.map((name) => `billing-${name}`) : []),
  ];

  // What was filled in before the scripts came is in the fields, but not here.
  const readFields = useEffectEvent(() => {
    if (!form.current) return;
    // Only these. What the payment service has in there stays there.
    const early = new FormData(form.current);
    const typed = Object.fromEntries(
      [
        "email",
        "phone",
        ...addressNames,
        ...addressNames.map((name) => `billing-${name}`),
      ].flatMap((name) => {
        const value = early.get(name);
        const isNew =
          typeof value === "string" && value !== (values[name] ?? "");
        return isNew ? [[name, value]] : [];
      }),
    );
    setValues((before) => ({ ...before, ...typed }));
    if (typed.country) onCountryChange?.(typed.country);
    const way = early.get("delivery");
    if (typeof way === "string" && way !== delivery?.value) setPicked(way);
    if (early.has("hide-prices")) setHidePrices(true);
    if (early.has("other-address")) setOtherAddress(true);
  });
  useLayoutEffect(() => readFields(), []);

  function getError(name: string, value: string) {
    const text = value.trim();
    const field = name.replace("billing-", "");
    if (field === "email") {
      if (!text) return words.noEmail;
      return isEmail(text) ? undefined : words.wrongEmail;
    }
    if (field === "name" && !text) return words.noName;
    if (field === "street" && !text) return words.noStreet;
    if (field === "town" && !text) return words.noTown;
    if (field === "postcode") {
      if (!text) return words.noPostcode;
      const country = values[name.replace("postcode", "country")];
      return isPostcode(text, country) ? undefined : words.wrongPostcode;
    }
  }

  function change(name: string, value: string) {
    setValues((before) => ({ ...before, [name]: value }));
    // A postcode that is wrong in one country can be right in the next.
    const cleared = name.endsWith("country")
      ? name.replace("country", "postcode")
      : name;
    setErrors((before) => without(before, cleared));
    if (name === "country") onCountryChange?.(value);
    if (name === "street" && failure?.problem === "address") {
      setFailure(undefined);
    }
  }

  /** A field passed by empty is not a mistake yet. Pay asks for those. */
  function leave(event: FocusEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    if (!value.trim()) return;
    const error = getError(name, value);
    if (!error) return;
    const show = () => setErrors((before) => ({ ...before, [name]: error }));
    // A message that comes up mid-press would push the button from under it.
    if (isPressing.current) {
      window.addEventListener("pointerup", () => setTimeout(show), {
        once: true,
      });
    } else show();
  }

  function focusField(name: string) {
    form.current
      ?.querySelector<HTMLElement>(`[name="${CSS.escape(name)}"]`)
      ?.focus();
  }

  async function pay(event: FormEvent) {
    event.preventDefault();
    if (isBusy.current) return;

    const found: Record<string, string> = {};
    for (const name of names) {
      const error = getError(name, values[name] ?? "");
      if (error) found[name] = error;
    }
    setErrors(found);
    const wrong = names.find((name) => found[name]);
    if (wrong) {
      setFailure(undefined);
      focusField(wrong);
      return;
    }

    isBusy.current = true;
    key.current ||= makeKey();
    // The fields lock, so focus can't stay in one of them.
    button.current?.focus({ preventScroll: true });
    setFailure(undefined);
    setStatus("paying");
    try {
      const answer = await onPay({
        key: key.current,
        email: values.email.trim(),
        phone: values.phone?.trim() ?? "",
        address: getAddress(values),
        billing: otherAddress ? getAddress(values, "billing-") : undefined,
        delivery: delivery?.value ?? "",
        hidePrices,
        total,
      });
      if (!answer) {
        // It stays locked, so nothing can be paid again until the page changes.
        setStatus("paid");
        return;
      }
      key.current = "";
      setFailure(answer);
    } catch {
      // Nobody knows, so the next try carries the same key.
      setFailure({ problem: "no answer" });
    }
    isBusy.current = false;
    setStatus("open");
  }

  const isAddressWrong = failure?.problem === "address";
  useEffect(() => {
    if (!isAddressWrong || status !== "open") return;
    form.current?.querySelector<HTMLElement>('[name="street"]')?.focus();
  }, [isAddressWrong, status]);

  const shell = cn(
    "bg-background px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
    className,
  );
  const headingClass =
    "text-2xl leading-tight font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-3xl";

  if (isEmpty) {
    return (
      <section className={shell}>
        <div className="mx-auto w-full max-w-7xl">
          {changes.length > 0 && (
            <ul className="mb-4 space-y-1 text-base text-pretty wrap-anywhere">
              {changes.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          )}
          <p
            ref={emptyLine}
            tabIndex={-1}
            className={cn(headingClass, "outline-none")}
          >
            {words.empty}
          </p>
          {emptyAction && (
            <Link
              href={emptyAction.href}
              className={getButtonClass({ size: "lg", className: "mt-6" })}
            >
              {emptyAction.label}
            </Link>
          )}
        </div>
      </section>
    );
  }

  const isLocked = status !== "open";
  const count = words.getCount(
    bought.reduce((sum, { quantity }) => sum + quantity, 0),
  );
  const label = showLabel && (
    <ParcelLabel
      address={getAddress(values)}
      country={
        countries.find(({ value }) => value === values.country)?.label ?? ""
      }
      postage={
        delivery?.price ? money.short(delivery.price) : capitalize(words.free)
      }
      stamp={stamp}
    />
  );
  const totalUp = (
    <CountUp
      value={total / money.unit}
      from={total / money.unit}
      decimals={money.decimals}
      duration={250}
      locale={locale}
      format={{ style: "currency", currency }}
    />
  );
  const bill = (
    <Bill
      items={bought}
      lines={[
        ...lines.map(({ label: name, amount }) => ({
          label: name,
          text: money.exact(amount),
        })),
        {
          label: words.delivery,
          text: delivery?.price ? money.exact(delivery.price) : words.free,
        },
      ]}
      format={money.exact}
      getEach={words.getEach}
      totalLabel={words.total}
      total={totalUp}
      tax={
        taxRate &&
        words.getTax(money.exact(Math.round(total - total / (1 + taxRate))))
      }
    />
  );
  const fields = {
    words,
    values,
    errors,
    countries,
    hasPlainList: Boolean(action),
    ready,
    onChange: change,
    onLeave: leave,
  };

  return (
    <section
      aria-labelledby={`${id}-where`}
      className={shell}
      onPointerDownCapture={() => {
        isPressing.current = true;
        const up = () => {
          isPressing.current = false;
          window.removeEventListener("pointerup", up);
          window.removeEventListener("pointercancel", up);
        };
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
      }}
    >
      <div className="mx-auto grid w-full max-w-7xl items-start gap-x-8 gap-y-8 lg:grid-cols-12">
        <details className="group border-y border-border lg:hidden">
          <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 rounded-sm text-lg select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 wrap-anywhere tabular-nums">
              {count}, {totalUp}
            </span>
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5 shrink-0 transition-[rotate] duration-(--duration) ease-(--ease) group-open:rotate-180 motion-reduce:transition-none"
            >
              <path d="m4 6 4 4 4-4" />
            </svg>
          </summary>
          <div className="pt-2 pb-4">{bill}</div>
        </details>

        <form
          ref={form}
          // The browser checks it until the scripts can.
          noValidate={ready}
          method="post"
          action={action}
          aria-labelledby={`${id}-where`}
          onSubmit={pay}
          className="min-w-0 lg:col-span-7"
        >
          <div
            inert={isLocked}
            className={cn(
              "space-y-12 transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150",
              isLocked && "opacity-60",
            )}
          >
            <div>
              <Heading id={`${id}-where`} className={headingClass}>
                {words.where}
              </Heading>
              <div className="mt-6 grid gap-4">
                <TextField
                  type="email"
                  name="email"
                  inputMode="email"
                  autoComplete="email"
                  label={words.email}
                  {...needed}
                  value={values.email ?? ""}
                  error={errors.email}
                  onChange={(event) => change("email", event.target.value)}
                  onBlur={leave}
                />
                <AddressFields
                  {...fields}
                  streetError={
                    failure?.problem === "address" ? failure.text : undefined
                  }
                  streets={
                    failure?.problem === "address" ? failure.streets : undefined
                  }
                  onStreet={(street) => {
                    change("street", street);
                    focusField("street");
                  }}
                />
                <TextField
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  label={words.phone}
                  hint={words.phoneHint}
                  value={values.phone ?? ""}
                  onChange={(event) => change("phone", event.target.value)}
                />
              </div>
            </div>

            {label && <div className="lg:hidden">{label}</div>}

            <div>
              <Heading id={`${id}-how`} className={headingClass}>
                {words.how}
              </Heading>
              <RadioGroup
                aria-labelledby={`${id}-how`}
                name="delivery"
                // Without scripts the dot can't travel, so the ring fills in.
                className="mt-4 noscript:[&_input+span]:hidden noscript:[&_input:checked]:border-6"
                value={delivery?.value ?? null}
                onValueChange={(value) => setPicked(value ?? undefined)}
                options={deliveries.map(({ value, label: when, ...each }) => ({
                  value,
                  hint: each.detail,
                  label: `${when}, ${each.price ? money.short(each.price) : words.free}`,
                }))}
              />
              <Checkbox
                name="hide-prices"
                className="mt-4"
                label={words.hidePrices}
                hint={words.hidePricesHint}
                checked={hidePrices}
                onChange={(event) => setHidePrices(event.target.checked)}
              />
            </div>

            <div
              role="group"
              aria-labelledby={`${id}-card`}
              className="group/card"
            >
              <Heading id={`${id}-card`} className={headingClass}>
                {words.card}
              </Heading>
              <div className="mt-6">{payment}</div>
              <Checkbox
                name="other-address"
                className="mt-4"
                label={words.otherAddress}
                checked={otherAddress}
                onChange={(event) => setOtherAddress(event.target.checked)}
              />
              {/* Until the scripts are here, the checkbox shows them by itself. */}
              {(otherAddress || (action && !ready)) && (
                <div
                  className={cn(
                    "mt-4 grid gap-4 transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150 starting:opacity-0",
                    !otherAddress &&
                      "hidden group-has-[[name=other-address]:checked]/card:grid",
                  )}
                >
                  <AddressFields {...fields} prefix="billing-" />
                </div>
              )}
            </div>
          </div>

          <div className="mt-8">
            <input type="hidden" name="total" value={total} />
            <div role="alert" className="text-base text-pretty">
              {failure && failure.problem !== "address" && (
                <p className="mb-4 text-destructive">
                  {failure.problem === "refused"
                    ? (failure.text ?? words.refused)
                    : failure.problem === "changed"
                      ? words.changed
                      : words.noAnswer}
                </p>
              )}
            </div>
            {changes.length > 0 && (
              <ul className="mb-4 space-y-1 text-base text-pretty wrap-anywhere">
                {changes.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            )}
            <Button
              ref={button}
              type="submit"
              size="lg"
              loading={status === "paying"}
              loadingLabel={words.paying}
              aria-disabled={isLocked || undefined}
              // Without an `action` a press would only reload the page. The wait
              // until the scripts are here is short, and it doesn't show.
              disabled={!ready && !action}
              className="w-full px-4 disabled:cursor-pointer disabled:opacity-100"
            >
              {status === "paid" ? (
                words.paid
              ) : (
                <span>
                  {words.pay} {totalUp}
                </span>
              )}
            </Button>
            {/* Its room is kept, so nothing moves when it says something. */}
            <p aria-hidden className="mt-2 min-h-6 text-center text-base">
              {status === "paying" && words.paying}
            </p>
            <p role="status" className="sr-only">
              {status === "paid" && words.paid}
            </p>
            {!action && noScript && (
              <noscript>
                <div className="mt-4 text-base text-pretty wrap-anywhere">
                  {noScript}
                </div>
              </noscript>
            )}
          </div>
        </form>

        <div className="hidden min-w-0 space-y-8 lg:col-span-5 lg:block xl:col-span-4 xl:col-start-9 lg:[@media(min-height:50rem)]:sticky lg:[@media(min-height:50rem)]:top-8">
          {label}
          <section aria-label={words.bill}>{bill}</section>
        </div>
      </div>
    </section>
  );
}

/** A field that can't be empty. The browser asks for it until the scripts can. */
function getNeeded(asksItself: boolean) {
  return {
    "aria-required": true,
    required: !asksItself,
    // The star would go again once the scripts are here.
    requiredMark: false,
  };
}

function AddressFields({
  prefix = "",
  words,
  values,
  errors,
  countries,
  hasPlainList,
  ready,
  onChange,
  onLeave,
  streetError,
  streets = [],
  onStreet,
}: {
  prefix?: "" | "billing-";
  words: CheckoutTexts;
  values: Record<string, string>;
  errors: Record<string, string>;
  countries: CheckoutProps["countries"];
  /** The browser's own list of countries, which works without scripts. */
  hasPlainList: boolean;
  ready: boolean;
  onChange: (name: string, value: string) => void;
  onLeave: (event: FocusEvent<HTMLInputElement>) => void;
  streetError?: string;
  streets?: readonly string[];
  onStreet?: (street: string) => void;
}) {
  const kind = prefix ? "billing" : "shipping";
  // The other address can be left closed, and then nobody has to fill it in.
  const needed = getNeeded(ready || prefix !== "");
  function getField(name: string, fill: string) {
    return {
      name: `${prefix}${name}`,
      autoComplete: `${kind} ${fill}`,
      value: values[`${prefix}${name}`] ?? "",
      error: errors[`${prefix}${name}`],
      onChange: (event: { target: HTMLInputElement }) =>
        onChange(`${prefix}${name}`, event.target.value),
      onBlur: onLeave,
    };
  }
  const street = getField("street", "address-line1");

  return (
    <>
      <TextField
        {...getField("name", "name")}
        label={words.name}
        autoCapitalize="words"
        spellCheck={false}
        {...needed}
      />
      <div>
        <TextField
          {...street}
          error={street.error ?? streetError}
          label={words.street}
          autoCapitalize="words"
          spellCheck={false}
          {...needed}
        />
        {streets.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {streets.map((each) => (
              <Button
                key={each}
                variant="outline"
                onClick={() => onStreet?.(each)}
                className="h-11 max-w-full"
              >
                {each}
              </Button>
            ))}
          </div>
        )}
      </div>
      <TextField
        {...getField("extra", "address-line2")}
        label={words.extra}
        autoCapitalize="words"
        spellCheck={false}
      />
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <TextField
          {...getField("town", "address-level2")}
          label={words.town}
          autoCapitalize="words"
          spellCheck={false}
          {...needed}
        />
        <TextField
          {...getField("postcode", "postal-code")}
          label={words.postcode}
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          {...needed}
        />
      </div>
      {countries.length > 1 && hasPlainList && (
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">
            {words.country}
          </span>
          <span className="relative block">
            <select
              name={`${prefix}country`}
              autoComplete={`${kind} country`}
              value={values[`${prefix}country`]}
              onChange={(event) =>
                onChange(`${prefix}country`, event.target.value)
              }
              className="block h-11 w-full cursor-pointer appearance-none truncate rounded-lg border border-input bg-card pr-9 pl-3 text-base text-card-foreground transition-colors duration-(--duration) ease-(--ease) focus:border-foreground focus:outline-hidden motion-reduce:duration-150"
            >
              {countries.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
            >
              <path d="m4 6 4 4 4-4" />
            </svg>
          </span>
        </label>
      )}
      {countries.length > 1 && !hasPlainList && (
        <Select
          name={`${prefix}country`}
          autoComplete={`${kind} country`}
          label={words.country}
          options={countries}
          value={values[`${prefix}country`]}
          onValueChange={(value) =>
            value && onChange(`${prefix}country`, value)
          }
        />
      )}
    </>
  );
}

/** The form over again, as the driver will read it. Screen readers have the
    fields themselves. */
function ParcelLabel({
  address,
  country,
  postage,
  stamp,
}: {
  address: CheckoutAddress;
  country: string;
  postage: string;
  stamp?: ReactNode;
}) {
  const rows = [
    address.name,
    [address.extra, address.street].filter(Boolean).join(", "),
    address.town,
    address.postcode.toUpperCase(),
    country,
  ];
  return (
    <div
      aria-hidden
      className="relative rounded-xl border border-border bg-card p-4 text-card-foreground md:p-6"
    >
      <div className="absolute top-4 right-4 h-22.5 w-17.5 bg-primary text-center text-primary-foreground [mask:radial-gradient(3px,#0000_98%,#000)_-5px_-5px/10px_10px,linear-gradient(#000_0_0)_center/calc(100%-10px)_calc(100%-10px)_no-repeat] md:top-6 md:right-6">
        <div className="flex h-full flex-col items-center justify-center gap-1">
          <span className="w-8 empty:hidden [&_svg]:h-auto [&_svg]:w-full">
            {stamp}
          </span>
          <span className="text-base font-semibold tabular-nums">
            {postage}
          </span>
        </div>
      </div>
      {rows.map((text, index) => (
        <p
          key={index}
          className={cn(
            "flex min-h-10 items-end border-b border-border pb-1 text-lg leading-snug font-medium",
            // The first two make room for the stamp.
            index < 2 && "mr-22",
          )}
        >
          {text.trim() && (
            <span className="min-w-0 transition-[clip-path] duration-300 ease-(--ease) wrap-anywhere [clip-path:inset(-10%_0)] motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:starting:opacity-0 starting:[clip-path:inset(-10%_100%_-10%_0)] motion-reduce:starting:[clip-path:inset(-10%_0)]">
              {text}
            </span>
          )}
        </p>
      ))}
    </div>
  );
}

function Bill({
  items,
  lines,
  format,
  getEach,
  totalLabel,
  total,
  tax,
}: {
  items: readonly CheckoutItem[];
  lines: readonly { label: string; text: string }[];
  format: (price: number) => string;
  getEach: CheckoutTexts["getEach"];
  totalLabel: string;
  total: ReactNode;
  tax?: ReactNode;
}) {
  return (
    <div className="text-base tabular-nums">
      {/* It can be reached with the keyboard, as a long one scrolls. */}
      <ul className="max-h-86 space-y-4 overflow-y-auto overscroll-contain">
        {items.map(({ id, name, detail, price, quantity, image }) => (
          <li key={id} className="flex items-center gap-4">
            {items.some((item) => item.image) && (
              <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover">
                {image}
              </div>
            )}
            <div className="min-w-0 grow wrap-anywhere">
              <p className="font-semibold">
                {quantity} × {name}
              </p>
              <p className="text-muted-foreground">
                {detail && <>{detail}, </>}
                {getEach(format(price))}
              </p>
            </div>
            <p className="shrink-0">{format(price * quantity)}</p>
          </li>
        ))}
      </ul>
      <dl className="mt-4 space-y-1 border-t border-border pt-4">
        {lines.map(({ label, text }) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="min-w-0 wrap-anywhere">{label}</dt>
            <dd className="shrink-0">{text}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 text-lg font-semibold">
          <dt className="min-w-0 wrap-anywhere">{totalLabel}</dt>
          <dd className="shrink-0">{total}</dd>
        </div>
      </dl>
      {tax && <p className="mt-1 text-muted-foreground">{tax}</p>}
    </div>
  );
}

const addressNames = ["name", "street", "extra", "town", "postcode", "country"];

function getAddress(
  values: Record<string, string>,
  prefix = "",
): CheckoutAddress {
  const get = (name: string) => values[prefix + name]?.trim() ?? "";
  return {
    name: get("name"),
    street: get("street"),
    extra: get("extra"),
    town: get("town"),
    postcode: get("postcode"),
    country: get("country"),
  };
}

function without(all: Record<string, string>, name: string) {
  return Object.fromEntries(
    Object.entries(all).filter(([key]) => key !== name),
  );
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function isEmail(text: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text);
}

/** British ones have one shape. Elsewhere anything goes. */
function isPostcode(text: string, country: string) {
  if (!["GB", "IM", "JE", "GG"].includes(country)) return true;
  return /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(text);
}

/** Not `crypto.randomUUID`, which is missing on a page without https. */
function makeKey() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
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
