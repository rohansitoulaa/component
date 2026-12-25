"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type ElementType,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "@/lib/utils";
import { Button, getButtonClass } from "@/library/button/button";
import { NumberStepper } from "@/library/number-stepper/number-stepper";
import { TextField } from "@/library/text-field/text-field";

export type HeroPhotoAction = { label: ReactNode; href: string };

export interface HeroPhotoProps extends Omit<
  ComponentProps<"section">,
  "title"
> {
  /** Nine words or fewer. */
  title: ReactNode;
  /** The headline's level on the page. */
  headingLevel?: 1 | 2 | 3;
  /** One or two sentences under the headline. */
  description?: ReactNode;
  /** One or two links that look like buttons. Leave them out when there is a bar. */
  actions?: readonly HeroPhotoAction[];
  /** An `<img>`, or a `<video>` with a `poster` and without `autoPlay`. It fills the section. */
  media: ReactNode;
  /** Which part of the media stays in view, as `object-position`. */
  focus?: string;
  /** The same for phones and tablets, where only a narrow strip shows. */
  narrowFocus?: string;
  /** How dark the photo gets behind the words, in percent. */
  scrim?: number;
  /** Which end of the photo is quiet enough for words. */
  textPosition?: "top" | "bottom";
  /** What the button on a video is called while it plays. */
  pauseLabel?: string;
  /** What it is called while the video stands still. */
  playLabel?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
  /** A bar along the bottom, such as `HeroBookingBar`. */
  children?: ReactNode;
}

/** How much of the scrim is left at which distance, in percent. It stays strong
    as far as the words go, and then eases out so that no edge shows. */
const fades = {
  top: "100 0, 92 35, 68 55, 20 75, 5 85, 0 95",
  // With a bar under them, the words start higher up.
  bottom: "100 0, 97 60, 90 82, 60 92, 30 100",
  wide: "100 0, 97 35, 86 52, 56 70, 24 86, 6 95, 0 100",
};

function getFade(fade: keyof typeof fades, strength: number) {
  return fades[fade]
    .split(", ")
    .map((stop) => {
      const [share, place] = stop.split(" ").map(Number);
      return `color-mix(in oklab, var(--background) ${((strength * share) / 100).toFixed(1)}%, transparent) ${place}%`;
    })
    .join(", ");
}

/** Across a phone, and only behind the words where there is room beside them. */
function getScrims(strength: number, textPosition: "top" | "bottom") {
  const top = textPosition === "top";
  return {
    "--scrim": `linear-gradient(to ${top ? "bottom" : "top"}, ${getFade(textPosition, strength)})`,
    "--wide-scrim": `radial-gradient(78% 120% at 0% ${top ? 25 : 65}%, ${getFade("wide", strength)})`,
  };
}

export function HeroPhoto({
  title,
  headingLevel = 1,
  description,
  actions = [],
  media,
  focus = "50% 50%",
  narrowFocus = focus,
  scrim = 80,
  textPosition = "top",
  pauseLabel = "Pause the video",
  playLabel = "Play the video",
  linkComponent: Link = "a",
  className,
  children,
  ...props
}: HeroPhotoProps) {
  const Heading = `h${headingLevel}` as const;
  const box = useRef<HTMLDivElement>(null);
  const video = useVideo(box);

  return (
    <section
      {...props}
      className={cn(
        // Dark in both modes. The class is for projects that set the mode with one.
        "dark relative isolate flex min-h-[max(44rem,90svh)] flex-col bg-background px-4 pt-20 pb-4 text-foreground [color-scheme:dark] md:px-8 md:pt-24 md:pb-8 xl:px-20",
        className,
      )}
    >
      <div
        ref={box}
        className={cn(
          "absolute inset-0 -z-10 overflow-hidden [&_:is(img,video)]:absolute [&_:is(img,video)]:inset-0 [&_:is(img,video)]:size-full [&_:is(img,video)]:object-cover [&_:is(img,video)]:object-(--narrow-focus) lg:[&_:is(img,video)]:object-(--focus)",
          // A phone's bar would hide the picture, so most of it hangs below.
          Boolean(children) && "max-md:bottom-40",
        )}
        style={
          { "--focus": focus, "--narrow-focus": narrowFocus } as CSSProperties
        }
      >
        {media}
        <div
          aria-hidden
          className="absolute inset-0 bg-(image:--scrim) lg:bg-(image:--wide-scrim)"
          style={getScrims(scrim, textPosition) as CSSProperties}
        />
        {children && (
          // Where the photo ends behind a phone's bar.
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-background to-transparent md:hidden"
          />
        )}
      </div>

      <div
        className={cn(
          "mx-auto w-full max-w-7xl",
          textPosition === "bottom" && "mt-auto",
        )}
      >
        <Heading className="max-w-md text-5xl leading-none font-bold tracking-[-0.03em] text-balance wrap-anywhere md:text-6xl md:leading-none xl:max-w-lg xl:text-7xl xl:leading-none">
          {title}
        </Heading>
        {description && (
          <p className="mt-4 max-w-md text-lg text-pretty wrap-anywhere xl:mt-6 xl:text-xl">
            {description}
          </p>
        )}
        {actions.length > 0 && (
          // Two that don't fit side by side stack at full width.
          <div className="mt-6 flex flex-wrap gap-3 md:mt-8">
            {actions.map(({ label, href }, index) => (
              <Link
                key={href}
                href={href}
                className={getButtonClass({
                  variant: index === 0 ? "primary" : "secondary",
                  size: "lg",
                  className: "grow px-4 sm:grow-0 sm:px-6",
                })}
              >
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>

      {children && (
        <div
          className={cn(
            "mx-auto w-full max-w-7xl",
            textPosition === "top"
              ? // On a tall phone the photo gets the spare height, not the bar.
                "pt-[max(12rem,90svh-36.5rem)] md:mt-auto md:pt-16"
              : "pt-8",
          )}
        >
          {children}
        </div>
      )}

      {video.found && (
        <button
          type="button"
          onClick={video.toggle}
          aria-label={video.playing ? pauseLabel : playLabel}
          className={getButtonClass({
            variant: "secondary",
            className:
              "absolute top-4 right-4 size-11 px-0 md:right-8 xl:right-20",
          })}
        >
          <svg aria-hidden viewBox="0 0 20 20" className="size-5">
            <path
              d={
                video.playing ? "M6 4h3v12H6zM11 4h3v12h-3z" : "M6 4l10 6-10 6z"
              }
              fill="currentColor"
            />
          </svg>
        </button>
      )}
    </section>
  );
}

/** Plays a video while it is on screen, unless someone paused it or asked for less motion. */
function useVideo(box: RefObject<HTMLElement | null>) {
  const [found, setFound] = useState(false);
  const [playing, setPlaying] = useState(false);
  /** What the button last asked for. Nothing yet means the browser's setting decides. */
  const wish = useRef<"play" | "pause">(undefined);

  useEffect(() => {
    const video = box.current?.querySelector("video");
    if (!video) return;
    const controller = new AbortController();
    const { signal } = controller;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;

    function update() {
      if (!video) return;
      const wanted = wish.current ? wish.current === "play" : !calm.matches;
      // It may not be allowed to start, and then the poster stays.
      if (visible && wanted) video.play().catch(() => {});
      else video.pause();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      setFound(true);
      update();
    });
    observer.observe(video);
    calm.addEventListener("change", update, { signal });
    video.addEventListener("play", () => setPlaying(true), { signal });
    video.addEventListener("pause", () => setPlaying(false), { signal });
    return () => {
      controller.abort();
      observer.disconnect();
      setFound(false);
    };
  }, [box]);

  function toggle() {
    const video = box.current?.querySelector("video");
    if (!video) return;
    wish.current = video.paused ? "play" : "pause";
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  return { found, playing, toggle };
}

export type HeroBooking = {
  /** As YYYY-MM-DD. */
  arrive: string;
  /** As YYYY-MM-DD. */
  leave: string;
  guests: number;
};

/** What a search found. */
export type HeroBookingAnswer = {
  text: string;
  /** Takes the button's place, such as "Choose a room", until the dates change. */
  action?: { label: string; href: string };
};

export interface HeroBookingBarProps extends Omit<
  ComponentProps<"form">,
  "action" | "onSubmit" | "defaultValue" | "children"
> {
  /** Called with dates that make sense. Return a promise and the button waits. Return text, such as when nothing is free, and it shows in the bar. Return an `action` with it, and there is somewhere to go next. */
  onSearch?: (
    booking: HeroBooking,
  ) =>
    | void
    | string
    | HeroBookingAnswer
    | Promise<void | string | HeroBookingAnswer>;
  /** The address the form opens, with `arrive`, `leave` and `guests` added to it. A server action can't be passed here. The bar also works before the scripts load or without them. Without `onSearch` it always goes there. Without `action`, the button waits for the scripts. */
  action?: string;
  /** What is filled in at the start. */
  defaultValue?: Partial<HeroBooking>;
  /** The first day someone can arrive, as YYYY-MM-DD. */
  minDate?: string;
  maxGuests?: number;
  arriveLabel?: string;
  leaveLabel?: string;
  guestsLabel?: string;
  searchLabel?: string;
  /** Shown when no arrival day is chosen. */
  arriveError?: string;
  /** Shown when no leaving day is chosen. */
  leaveError?: string;
  /** Shown when someone arrives before `minDate`. Gets that day. */
  pastError?: (minDate: string) => string;
  /** Shown when someone leaves too early. Gets the day they arrive. */
  orderError?: (arrive: string) => string;
  /** Shown when the promise fails. */
  errorLabel?: string;
  /** The language days are written in, also in the fields. A browser alone may turn day and month round. */
  locale?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

const subscribeToNothing = () => () => {};

export function HeroBookingBar({
  onSearch,
  action,
  defaultValue = {},
  minDate,
  maxGuests = 6,
  arriveLabel = "Arrive",
  leaveLabel = "Leave",
  guestsLabel = "Guests",
  searchLabel = "See free rooms",
  arriveError = "Pick the day you arrive.",
  leaveError = "Pick the day you leave.",
  pastError = (minDate) => `Arrive on ${minDate} or later.`,
  orderError = (arrive) => `Leave after ${arrive}.`,
  errorLabel = "We couldn’t look that up. Try again.",
  locale = "en-GB",
  linkComponent: Link = "a",
  className,
  ...props
}: HeroBookingBarProps) {
  const [booking, setBooking] = useState({
    arrive: "",
    leave: "",
    guests: 2,
    ...defaultValue,
  });
  const [errors, setErrors] = useState<{ arrive?: string; leave?: string }>({});
  const [message, setMessage] = useState("");
  /** The next step, as wide as the button was, so the fields stay. */
  const [next, setNext] = useState<{
    label: string;
    href: string;
    width: number;
  }>();
  const [searching, setSearching] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  /** False in the server's HTML, and until the scripts have taken over. */
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  /** Counts changes, so an answer about other dates isn't shown. */
  const edition = useRef(0);

  // What someone filled in before the scripts were there still counts.
  useLayoutEffect(() => {
    const get = (name: string) =>
      form.current?.querySelector<HTMLInputElement>(`[name=${name}]`)?.value;
    setBooking((last) => ({
      arrive: get("arrive") || last.arrive,
      leave: get("leave") || last.leave,
      guests: Number(get("guests")) || last.guests,
    }));
  }, []);

  // The button is gone, and the link is where it was.
  useEffect(() => {
    if (next && document.activeElement === document.body) {
      form.current
        ?.querySelector<HTMLElement>("[data-next]")
        ?.focus({ preventScroll: true });
    }
  }, [next]);

  function change(changes: Partial<HeroBooking>) {
    edition.current++;
    setBooking((last) => ({ ...last, ...changes }));
    setNext(undefined);
    setMessage("");
    setErrors({});
  }

  async function search(event: FormEvent<HTMLFormElement>) {
    if (searching) {
      event.preventDefault();
      return;
    }
    const { arrive, leave } = booking;
    const found: typeof errors = {};
    if (!arrive) found.arrive = arriveError;
    else if (minDate && arrive < minDate) {
      found.arrive = pastError(formatDay(minDate, locale));
    }
    if (!leave) found.leave = leaveError;
    else if (arrive && leave <= arrive) {
      found.leave = orderError(formatDay(arrive, locale));
    }
    setErrors(found);
    setMessage("");
    const wrong = found.arrive ? "arrive" : found.leave ? "leave" : undefined;
    // Nobody here takes it, so the browser opens the page with the results.
    if (!wrong && action && !onSearch) return;
    event.preventDefault();
    if (wrong) {
      event.currentTarget
        .querySelector<HTMLElement>(`[name=${wrong}]`)
        ?.focus();
      return;
    }

    const asked = edition.current;
    setSearching(true);
    try {
      const answer = await onSearch?.(booking);
      if (!answer || asked !== edition.current) return;
      if (typeof answer === "string") {
        setMessage(answer);
        return;
      }
      setMessage(answer.text);
      if (answer.action) {
        const width =
          form.current?.querySelector<HTMLElement>("[type=submit]")
            ?.offsetWidth ?? 0;
        setNext({ ...answer.action, width });
      }
    } catch {
      setMessage(errorLabel);
    } finally {
      setSearching(false);
    }
  }

  return (
    <form
      {...props}
      ref={form}
      action={action}
      // The browser checks it until the scripts can.
      noValidate={ready}
      onSubmit={search}
      className={cn(
        "grid grid-cols-[repeat(2,minmax(0,1fr))] items-start gap-x-3 gap-y-4 rounded-xl border border-border bg-card p-4 text-card-foreground md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto] md:gap-x-4 lg:p-6",
        "[&_input::-webkit-date-and-time-value]:text-left",
        className,
      )}
    >
      <DateField
        name="arrive"
        required={!ready}
        requiredMark={false}
        label={arriveLabel}
        min={minDate}
        value={booking.arrive}
        error={errors.arrive}
        onChange={(event) => change({ arrive: event.target.value })}
        locale={locale}
      />
      <DateField
        name="leave"
        required={!ready}
        requiredMark={false}
        label={leaveLabel}
        min={booking.arrive || minDate}
        value={booking.leave}
        error={errors.leave}
        onChange={(event) => change({ leave: event.target.value })}
        locale={locale}
      />
      <NumberStepper
        name="guests"
        label={guestsLabel}
        min={1}
        max={maxGuests}
        value={booking.guests}
        onValueChange={(guests) => change({ guests: guests ?? 1 })}
        className="max-md:col-span-2 max-md:w-full max-md:[&>div]:w-full"
      />
      {next ? (
        <Link
          data-next
          href={next.href}
          style={{ minWidth: next.width }}
          className={getButtonClass({
            size: "lg",
            className: "max-md:col-span-2 md:mt-6.5 md:h-11",
          })}
        >
          {next.label}
        </Link>
      ) : (
        <Button
          type="submit"
          size="lg"
          loading={searching}
          // A press before the scripts run would only reload the page, so
          // without an `action` the button waits. It doesn't show.
          disabled={!ready && !action}
          // Level with the fields, which have a label above them.
          className="disabled:cursor-pointer disabled:opacity-100 max-md:col-span-2 md:mt-6.5 md:h-11"
        >
          {searchLabel}
        </Button>
      )}
      <p
        role="status"
        // The bar grows away from the button, so the button stays put.
        className="col-span-full text-base text-pretty wrap-anywhere empty:hidden md:order-first"
      >
        {message}
      </p>
    </form>
  );
}

/** A date field that says "Fri 11 Jun" until someone is in it. */
function DateField({
  value,
  locale,
  ...props
}: ComponentProps<typeof TextField> & { value: string; locale: string }) {
  return (
    <div className="group relative min-w-0 max-[22rem]:col-span-2">
      <TextField
        {...props}
        type="date"
        value={value}
        className={
          value &&
          "[&_input:not(:focus)::-webkit-datetime-edit]:opacity-0 noscript:[&_input:not(:focus)::-webkit-datetime-edit]:opacity-100"
        }
      />
      {value && (
        <span
          aria-hidden
          // Over the text of the field, which has a label above it.
          className="pointer-events-none absolute top-6.5 left-3.25 flex h-11 items-center text-base tabular-nums group-has-[input:focus]:hidden noscript:hidden"
        >
          {formatDay(value, locale)}
        </span>
      )}
    </div>
  );
}

function formatDay(date: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })
    .format(new Date(`${date}T00:00Z`))
    .replace(",", "");
}
