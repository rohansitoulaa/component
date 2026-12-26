"use client";

import {
  useEffectEvent,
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
import { Button, getButtonClass } from "@/library/button/button";
import { DatePicker } from "@/library/date-picker/date-picker";
import { Drawer } from "@/library/drawer/drawer";
import { NumberStepper } from "@/library/number-stepper/number-stepper";
import { Popover } from "@/library/popover/popover";

export type StaySearchValue = {
  /** As YYYY-MM-DD. Without nights, somebody is only looking. */
  arrive?: string;
  /** As YYYY-MM-DD. */
  leave?: string;
  adults: number;
  children: number;
  dogs: number;
};

const words = {
  nights: "Arrive and leave",
  arrive: "Arrive",
  leave: "Leave",
  people: "People",
  adults: "Adults",
  children: "Children",
  dogs: "Dogs",
  /** On the button that opens the two numbers. */
  countPeople: (adults: number, children: number) =>
    [
      `${adults} ${adults === 1 ? "adult" : "adults"}`,
      children > 0 && `${children} ${children === 1 ? "child" : "children"}`,
    ]
      .filter(Boolean)
      .join(", "),
  /** The same button without scripts, where it can't follow the numbers. */
  howMany: "How many",
  done: "Done",
  /** Folded: "11 to 14 June, 4 of you, 1 dog". */
  to: "to",
  noNights: "No nights yet",
  ofYou: (people: number) => (people === 1 ? "just you" : `${people} of you`),
  countDogs: (dogs: number) => `${dogs} ${dogs === 1 ? "dog" : "dogs"}`,
  change: "Change",
  changeTitle: "Your stay",
  noArrive: "Pick the day you arrive.",
  noLeave: "Pick the day you leave.",
  sameDay: "Leave a day later, or more.",
  over: "Those nights are over. Pick new ones.",
  tooMany: (most: number) => `${most} people at most.`,
  failed: "That didn’t go through. Try again.",
};

export type StaySearchTexts = typeof words;

export interface StaySearchProps extends Omit<
  ComponentProps<"form">,
  "action" | "method" | "onSubmit" | "defaultValue"
> {
  /** The address the form opens, with `arrive`, `leave`, `adults`, `children` and `dogs` added to it. It also works without scripts. */
  action?: string;
  /** What was searched. A new one takes the place of what is in the fields. */
  value?: Partial<StaySearchValue>;
  /** Called instead of opening `action`. Return a promise and the button waits. Return text and it shows in the form. */
  onSearch?: (value: StaySearchValue) => void | string | Promise<void | string>;
  /** What is wrong with the nights, such as that they are over. It stays until they change, and the fields don't fold. */
  error?: string;
  /** The answer is on its way. The fields can still be used. */
  loading?: boolean;
  /** On a phone, one line that says what was searched and opens the fields. */
  folded?: boolean;
  /** The most adults and children together. */
  maxPeople?: number;
  /** With 0 there is no field for dogs. */
  maxDogs?: number;
  /** The first day somebody can arrive, as YYYY-MM-DD. Usually today at the houses. */
  minDate?: string;
  /** The last day somebody can leave, as YYYY-MM-DD. */
  maxDate?: string;
  submitLabel?: ReactNode;
  /** The language days are read and written in. */
  locale?: string;
  /** Any of the words, to change or translate them. */
  texts?: Partial<StaySearchTexts>;
  /** What else goes into the address: `<input type="hidden">`. */
  children?: ReactNode;
}

const nobody: StaySearchValue = {
  arrive: "",
  leave: "",
  adults: 2,
  children: 0,
  dogs: 0,
};

const subscribeToNothing = () => () => {};

export function StaySearch({
  action,
  value,
  onSearch,
  error: givenError = "",
  loading = false,
  folded: mayFold = false,
  maxPeople = 30,
  maxDogs = 9,
  minDate,
  maxDate,
  submitLabel = "Show houses",
  locale = "en-GB",
  texts,
  children,
  className,
  ...props
}: StaySearchProps) {
  const text = { ...words, ...texts };
  /** Nights that are over go, and the people and dogs stay. */
  const read = () => {
    const next = { ...nobody, ...value };
    const isOver = Boolean(minDate && next.arrive && next.arrive < minDate);
    return {
      stay: isOver ? { ...next, arrive: "", leave: "" } : next,
      error: givenError || (isOver ? text.over : ""),
    };
  };
  const given = JSON.stringify([value, givenError]);
  const [lastGiven, setLastGiven] = useState(given);
  const [stay, setStay] = useState(() => read().stay);
  /** What the folded line says, whatever is in the fields by now. */
  const [searched, setSearched] = useState(stay);
  const [error, setError] = useState(() => read().error);
  const [message, setMessage] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [open, setOpen] = useState(false);
  /** Counts changes, so an answer about something else isn't shown. */
  const edition = useRef(0);
  /** False in the server's HTML, and until the scripts have taken over. */
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  if (given !== lastGiven) {
    const next = read();
    setLastGiven(given);
    setStay(next.stay);
    setSearched(next.stay);
    setError(next.error);
    setMessage("");
  }

  // On a page that opens with something to put right, the fields are there.
  const folded = mayFold && !read().error;

  function change(changes: Partial<StaySearchValue>) {
    edition.current++;
    setStay((last) => ({ ...last, ...changes }));
    setError("");
    setMessage("");
  }

  async function submit(
    event: FormEvent<HTMLFormElement>,
    focusDay: (which: "arrive" | "leave") => void,
  ) {
    const { arrive, leave, adults, children: young } = stay;
    const problem =
      !arrive && leave
        ? text.noArrive
        : arrive && !leave
          ? text.noLeave
          : arrive && arrive === leave
            ? text.sameDay
            : "";
    if (waiting || problem || adults + young > maxPeople) {
      event.preventDefault();
      setError(problem);
      if (problem) focusDay(arrive ? "leave" : "arrive");
      return;
    }
    // Nobody here takes it, so the browser opens the page with the answer.
    if (!onSearch) return;
    event.preventDefault();
    const asked = edition.current;
    setMessage("");
    setWaiting(true);
    try {
      const answer = await onSearch(stay);
      if (asked !== edition.current) return;
      if (answer) {
        setMessage(answer);
        return;
      }
      setSearched(stay);
      setOpen(false);
    } catch {
      setMessage(text.failed);
    } finally {
      setWaiting(false);
    }
  }

  const shared = {
    action,
    stay,
    change,
    submit,
    error,
    message,
    loading: waiting || loading,
    canSend: Boolean(action) || ready,
    maxPeople,
    maxDogs,
    minDate,
    maxDate,
    submitLabel,
    locale,
    text,
    extra: children,
  };

  return (
    <>
      <Fields
        {...props}
        {...shared}
        className={cn(
          "rounded-xl border border-border bg-card p-4 text-card-foreground",
          folded && "max-md:hidden noscript:grid",
          className,
        )}
      />
      {folded && (
        <Drawer
          open={open}
          onOpenChange={setOpen}
          side="bottom"
          title={text.changeTitle}
          trigger={
            <button
              className={cn(
                "flex min-h-13 w-full cursor-pointer touch-manipulation items-center justify-between gap-4 rounded-xl border border-input bg-card px-4 py-2 text-start text-base text-card-foreground select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:hidden noscript:hidden",
                className,
              )}
            >
              <span className="min-w-0 font-medium text-pretty wrap-anywhere">
                {getSummary(searched, text, locale)}
              </span>
              <span className="shrink-0 underline decoration-1 underline-offset-4">
                {text.change}
              </span>
            </button>
          }
        >
          {ready && <Fields {...shared} stacked />}
        </Drawer>
      )}
    </>
  );
}

function Fields({
  stay,
  change,
  submit,
  error,
  message,
  loading,
  canSend,
  maxPeople,
  maxDogs,
  minDate,
  maxDate,
  submitLabel,
  locale,
  text,
  extra,
  stacked = false,
  className,
  ...props
}: Omit<ComponentProps<"form">, "children"> & {
  stay: StaySearchValue;
  change: (changes: Partial<StaySearchValue>) => void;
  submit: (
    event: FormEvent<HTMLFormElement>,
    focusDay: (which: "arrive" | "leave") => void,
  ) => void;
  error: string;
  message: string;
  loading: boolean;
  canSend: boolean;
  maxPeople: number;
  maxDogs: number;
  minDate?: string;
  maxDate?: string;
  submitLabel: ReactNode;
  locale: string;
  text: StaySearchTexts;
  extra: ReactNode;
  /** One under the other, in the drawer. */
  stacked?: boolean;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const firstDay = useRef<HTMLInputElement>(null);
  const lastDay = useRef<HTMLInputElement>(null);
  const { arrive, leave, adults, children, dogs } = stay;
  const people = adults + children;
  const tooMany = people > maxPeople ? text.tooMany(maxPeople) : "";

  // Numbers typed before the scripts were there still count.
  const keepEarly = useEffectEvent(() => {
    const get = (name: string, now: number) => {
      const typed = form.current?.querySelector<HTMLInputElement>(
        `[name=${name}]`,
      )?.value;
      return typed ? Number(typed) : now;
    };
    const typed = {
      adults: get("adults", adults),
      children: get("children", children),
      dogs: get("dogs", dogs),
    };
    if (
      typed.adults !== adults ||
      typed.children !== children ||
      typed.dogs !== dogs
    ) {
      change(typed);
    }
  });
  useLayoutEffect(() => keepEarly(), []);

  const steppers = (
    <>
      <NumberStepper
        name="adults"
        label={text.adults}
        min={1}
        max={Math.max(maxPeople - children, 1)}
        value={adults}
        onValueChange={(next) => change({ adults: next ?? 1 })}
        className="w-full [&>div]:w-full"
      />
      <NumberStepper
        name="children"
        label={text.children}
        min={0}
        max={Math.max(maxPeople - adults, 0)}
        value={children}
        onValueChange={(next) => change({ children: next ?? 0 })}
        className="w-full [&>div]:w-full"
      />
    </>
  );

  return (
    <form
      role="search"
      {...props}
      ref={form}
      method="get"
      onSubmit={(event) =>
        submit(event, (which) =>
          (which === "arrive" ? firstDay : lastDay).current?.focus(),
        )
      }
      className={cn(
        "grid grid-cols-2 items-start gap-x-3 gap-y-3",
        // The number of dogs doesn't fit into half of the narrowest phone.
        !stacked && "max-[22.5rem]:grid-cols-[minmax(0,1fr)_auto]",
        !stacked &&
          "md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,0.75fr)_auto] lg:gap-x-4",
        className,
      )}
    >
      {extra}
      <div className={cn("col-span-full min-w-0", !stacked && "lg:col-span-1")}>
        <DatePicker
          range
          name="arrive"
          endName="leave"
          ref={firstDay}
          endRef={lastDay}
          label={text.arrive}
          endLabel={text.leave}
          aria-label={text.nights}
          value={arrive ?? ""}
          endValue={leave ?? ""}
          onValueChange={(first, last) =>
            change({ arrive: first, leave: last })
          }
          min={minDate}
          max={maxDate}
          minNights={1}
          today={minDate}
          locale={locale}
          error={error || undefined}
          // On a phone it would lie on the people and the dogs.
          messages={stacked ? "below" : "md:over"}
          texts={{ tooShort: () => text.sameDay }}
        />
      </div>
      {stacked ? (
        steppers
      ) : (
        <div className={cn("min-w-0", maxDogs === 0 && "max-md:col-span-full")}>
          <p id={`${id}-people`} className="mb-1.5 text-sm font-medium">
            {text.people}
          </p>
          <Popover
            aria-label={text.people}
            align="start"
            className="w-60"
            trigger={
              <button
                aria-labelledby={`${id}-people ${id}-count`}
                className="flex min-h-11 w-full cursor-pointer touch-manipulation items-center rounded-lg border border-input bg-card px-3 py-2 max-[22.5rem]:px-2 text-start text-base text-card-foreground select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span id={`${id}-count`} className="min-w-0 wrap-anywhere">
                  <span className="noscript:hidden">
                    {text.countPeople(adults, children)}
                  </span>
                  <span className="hidden noscript:inline">{text.howMany}</span>
                </span>
                <svg
                  aria-hidden
                  viewBox="0 0 20 20"
                  className="ms-auto size-5 shrink-0 text-muted-foreground"
                >
                  <path
                    d="m5 7.5 5 5 5-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            }
          >
            <div className="grid gap-4">
              {steppers}
              <button
                type="button"
                data-close
                className={getButtonClass({
                  variant: "secondary",
                  className: "h-11 w-full noscript:hidden",
                })}
              >
                {text.done}
              </button>
            </div>
          </Popover>
          {tooMany && (
            <p role="alert" className="mt-1.5 text-sm text-destructive">
              {tooMany}
            </p>
          )}
        </div>
      )}
      {maxDogs > 0 && (
        <NumberStepper
          name="dogs"
          label={text.dogs}
          min={0}
          max={maxDogs}
          value={dogs}
          onValueChange={(next) => change({ dogs: next ?? 0 })}
          className={cn(
            "w-full min-w-0 [&>div]:w-full",
            stacked && "col-span-full",
          )}
        />
      )}
      <Button
        type="submit"
        size="lg"
        loading={loading}
        // A press before the scripts run would only reload the page, so
        // without an `action` the button waits. It doesn't show.
        disabled={!canSend}
        className={cn(
          "col-span-full h-11 w-full disabled:cursor-pointer disabled:opacity-100",
          // Level with the fields, which have a label above them.
          !stacked && "md:col-span-1 md:mt-6.5 md:w-auto",
        )}
      >
        {submitLabel}
      </Button>
      <p
        role="status"
        className="col-span-full text-base text-pretty wrap-anywhere empty:hidden"
      >
        {message}
      </p>
    </form>
  );
}

/** What was searched, as somebody would say it: "11 to 14 June, 4 of you". */
function getSummary(
  { arrive, leave, adults, children, dogs }: StaySearchValue,
  text: StaySearchTexts,
  locale: string,
) {
  return [
    arrive && leave ? getNights(arrive, leave, text.to, locale) : text.noNights,
    text.ofYou(adults + children),
    dogs > 0 && text.countDogs(dogs),
  ]
    .filter(Boolean)
    .join(", ");
}

/** The month once, if it is the same one. */
function getNights(arrive: string, leave: string, to: string, locale: string) {
  const write = (day: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(
      new Date(`${day}T00:00Z`),
    );
  const full = { day: "numeric", month: "long" } as const;
  const last = write(leave, full);
  const isOneMonth = arrive.slice(0, 7) === leave.slice(0, 7);
  // Only where the day comes first: "11 to 14 June", but "June 11 to June 14".
  const short = isOneMonth && /^\p{Nd}/u.test(last);
  return `${write(arrive, short ? { day: "numeric" } : full)} ${to} ${last}`;
}
