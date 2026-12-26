"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/library/button/button";
import { ChoiceChips } from "@/library/choice-chips/choice-chips";
import { IconButton } from "@/library/icon-button/icon-button";
import { NumberStepper } from "@/library/number-stepper/number-stepper";
import { TextField } from "@/library/text-field/text-field";

export type ContactBookingRoom = {
  id: string;
  /** What it is called in a sentence, such as "Room 5". */
  name: string;
  detail?: ReactNode;
  /** For one night. */
  price: number;
  /** The price is where it starts, such as when it depends on the season. */
  from?: boolean;
  /** The highest price, for a choice such as "Any room". It then has no total, because nobody knows it yet. */
  upTo?: number;
  /** An `<img>`, cropped to a square. */
  image?: ReactNode;
  /** The most guests it takes. */
  sleeps?: number;
  /** It only shows from this many guests, such as "Two rooms" from four. */
  fewest?: number;
  /** Nights somebody else has, as YYYY-MM-DD. */
  taken?: readonly string[];
};

/** Days are written as YYYY-MM-DD. The last night is the one before `leave`. */
export type ContactBookingStay = { arrive: string; leave: string };

export type ContactBookingRequest = ContactBookingStay & {
  nights: number;
  room: string;
  guests: number;
  name: string;
  email: string;
  /** The nights without any fee, unless `getTotal` says otherwise. With `upTo` it is the least it can cost. */
  total: number;
  /** What stands in the hidden field of `trap`. Send nothing then, and let the promise fail: it can be a person whose browser filled it in, and they need the number. */
  trapped?: string;
};

export type ContactBookingAnswer = void | "taken" | { today: string };

const english = {
  previous: "Month before",
  next: "Next month",
  calendar: "Nights",
  arrive: "arrive",
  leave: "leave",
  full: "full",
  leaveOnly: "full, you can leave on this day",
  pickArrive: "Pick the day you arrive.",
  /** For a day before today, such as one that ended while the page was open. */
  past: "That day is over. Pick the day you arrive.",
  pickLeave: (day: string) => `From ${day} until when?`,
  stay: (from: string, to: string) => `${from} to ${to}`,
  tooShort: (nights: number, day: string) =>
    `${day}s are ${nights} nights at least.`,
  across: "Somebody has a night in between. Pick an earlier day to leave.",
  guests: "Guests",
  rooms: "Room",
  /** Shows the other rooms, with `onlyDefaultRoom`. */
  change: "Change room",
  taken: "Taken on those nights",
  sleeps: (most: number) => `Sleeps ${most}`,
  noRoom: "Nothing is free for all of those nights.",
  noRoomForGuests: "No free room is big enough. Take two, or ring us.",
  otherNights: (from: string, to: string) => `Take ${from} to ${to}`,
  justTaken: (room: string, others: boolean) =>
    others
      ? `Somebody just took ${room}. These are still free on your nights.`
      : `Somebody just took ${room}, and it was the last one.`,
  name: "Your name",
  email: "Email",
  needsDates: "Pick your nights first.",
  needsLeave: "Pick the day you leave.",
  /** The labels of two plain date fields, where scripts are off. */
  arriveField: "Arrive",
  leaveField: "Leave",
  needsRoom: "Pick a room.",
  needsName: "Who is it for?",
  needsEmail: "We need an email address to write back.",
  perNight: "a night",
  from: (price: string) => `from ${price}`,
  range: (low: string, high: string) => `${low} to ${high}`,
  nights: (count: number) => `${count} ${count === 1 ? "night" : "nights"}`,
  included: "breakfast in",
  ask: (room?: string) => (room ? `Ask for ${room}` : "Ask for a room"),
  sending: "Asking",
  failed: "That didn’t reach us. Everything is still here, so try again.",
  sent: (room: string, day: string) =>
    `${room} is yours from ${day} if we don’t ring by six.`,
  again: "Ask for another room",
};
export type ContactBookingText = typeof english;

export interface ContactBookingProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2 | 3;
  /** A line under the heading. As a function it gets the name of the room that is picked. */
  description?: ReactNode | ((room?: string) => ReactNode);
  /** Today where the rooms are, as YYYY-MM-DD. Days before it can't be picked. */
  today: string;
  /** The month that shows first, as YYYY-MM. */
  month?: string;
  /** Nights nobody can have, whatever the room. */
  unavailable?: readonly string[];
  rooms: readonly ContactBookingRoom[];
  /** Something short under each day, and how a screen reader should say it. */
  dayNote?: (day: string) => { text: string; label: string } | undefined;
  /** What the small notes are. */
  dayNoteLabel?: ReactNode;
  /** Stays people often want. One that isn't free is left out. */
  shortcuts?: readonly (ContactBookingStay & { label: string })[];
  /** The fewest nights, or a rule by the day of arrival. */
  minNights?: number | ((arrive: string) => number);
  maxGuests?: number;
  /** What a room costs for this stay, with cleaning, tax and every other fee that nobody can refuse. Without it the total is the price a night times the nights, so give it as soon as there is a fee. It isn't asked about a room with `upTo`. */
  getTotal?: (
    stay: ContactBookingStay &
      Pick<ContactBookingRequest, "nights" | "guests" | "room">,
  ) => number;
  /** Nights that are picked at the start. */
  defaultStay?: ContactBookingStay;
  /** The `id` of the room that is picked at the start. */
  defaultRoom?: string;
  /** Starts with `defaultRoom` alone and a button for the others, such as when somebody comes from its page. Without scripts all of them show. */
  onlyDefaultRoom?: boolean;
  /** How many guests it starts with. */
  defaultGuests?: number;
  /** Asks for the room. Return "taken" when somebody was faster, and `{ today }` when the day of arrival is over by now where the rooms are. If the promise fails, everything stays and the button works again. */
  onRequest: (
    request: ContactBookingRequest,
  ) => Promise<ContactBookingAnswer> | ContactBookingAnswer;
  /** The address the form posts to. A server action can't be passed here. It gets `arrive`, `leave`, `guests`, `room`, `name` and `email`, so the form also works without scripts. Check the nights again there. Without it, the button waits for the scripts. */
  action?: string;
  /** The name of a hidden field for bots, which fill in everything, such as "subject". Pick one that no browser or password manager knows, so not "website" or "company". The `action` gets it too. */
  trap?: string;
  /** Where scripts are off and there is no `action`: how else to book, such as a number to ring. */
  noScript?: ReactNode;
  /** The language days and prices are written in. */
  locale?: string;
  /** Such as `GBP`. */
  currency?: string;
  weekStart?: "monday" | "sunday";
  /** A line by the button, such as what happens after it. */
  note?: ReactNode;
  /** Every word that isn't yours yet. */
  text?: Partial<ContactBookingText>;
}

const dayLength = 86_400_000;
const subscribeToNothing = () => () => {};
const toTime = (day: string) => Date.parse(`${day}T00:00Z`);
const addDays = (day: string, count: number) =>
  new Date(toTime(day) + count * dayLength).toISOString().slice(0, 10);
const countNights = ({ arrive, leave }: ContactBookingStay) =>
  Math.round((toTime(leave) - toTime(arrive)) / dayLength);
const getNights = (stay: ContactBookingStay) =>
  Array.from({ length: countNights(stay) }, (_, i) => addDays(stay.arrive, i));
const addMonths = (month: string, count: number) => {
  const [year, index] = month.split("-").map(Number);
  return new Date(Date.UTC(year, index - 1 + count)).toISOString().slice(0, 7);
};
/** A date field also takes a year of five digits. */
const isDay = (text: string) => /^\d{4}-\d\d-\d\d$/.test(text);
const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text);

/** How far ahead it looks for other nights. */
const daysAhead = 120;

export function ContactBooking({
  title,
  headingLevel = 2,
  description,
  today: firstToday,
  month: firstMonth,
  unavailable = [],
  rooms,
  dayNote,
  dayNoteLabel,
  shortcuts = [],
  minNights = 1,
  maxGuests = 4,
  getTotal,
  defaultStay,
  defaultRoom,
  onlyDefaultRoom = false,
  defaultGuests = 2,
  onRequest,
  action,
  trap,
  noScript,
  locale = "en-GB",
  currency = "GBP",
  weekStart = "monday",
  note,
  text,
  className,
  ...props
}: ContactBookingProps) {
  const Heading = `h${headingLevel}` as const;
  const words = { ...english, ...text };
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const message = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const confirmation = useRef<HTMLParagraphElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  const isSending = useRef(false);
  /** False in the server's HTML, and until the scripts have taken over. */
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  /** The day `onRequest` said it is, when that is later. */
  const [newToday, setNewToday] = useState("");
  const today = newToday > firstToday ? newToday : firstToday;
  const [pickedArrive, setArrive] = useState(defaultStay?.arrive);
  const [pickedLeave, setLeave] = useState(defaultStay?.leave);
  const [month, setMonth] = useState(
    firstMonth ?? (defaultStay?.arrive ?? today).slice(0, 7),
  );
  /** The one day the keyboard gets into the month by. */
  const [cursor, setCursor] = useState(defaultStay?.arrive ?? today);
  const [pointed, setPointed] = useState<string>();
  const [guests, setGuests] = useState<number | null>(
    Math.min(defaultGuests, maxGuests),
  );
  const [roomId, setRoomId] = useState(defaultRoom);
  const [isAlone, setIsAlone] = useState(onlyDefaultRoom);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  /** Rooms we were told are gone, before the page heard of it. */
  const [gone, setGone] = useState<{ room: string; nights: string[] }[]>([]);
  const [hint, setHint] = useState("");
  const [checked, setChecked] = useState(false);
  /** Which day was missing when they pressed the button. */
  const [missing, setMissing] = useState("");
  const [status, setStatus] = useState<"open" | "sending" | "failed">("open");
  /** Everything the confirmation shows, whatever happens to `rooms` after. */
  const [sent, setSent] = useState<
    ContactBookingRequest &
      Pick<ContactBookingRoom, "image" | "price" | "from" | "upTo"> & {
        roomName: string;
      }
  >();

  const show = (day: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(
      toTime(day),
    );
  const showShort = (day: string) =>
    show(day, { weekday: "short", day: "numeric", month: "short" });
  const showWeekday = (day: string) => show(day, { weekday: "long" });
  const showPrice = (amount: number, from?: boolean) => {
    const price = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      trailingZeroDisplay: "stripIfInteger",
    }).format(amount);
    return from ? words.from(price) : price;
  };
  const showRange = (low: number, high: number) =>
    words.range(showPrice(low), showPrice(high));
  const showNightly = ({
    price,
    from,
    upTo,
  }: Pick<ContactBookingRoom, "price" | "from" | "upTo">) =>
    `${upTo === undefined ? showPrice(price, from) : showRange(price, upTo)} ${words.perNight}`;

  const isTaken = (room: ContactBookingRoom, night: string) =>
    unavailable.includes(night) ||
    !!room.taken?.includes(night) ||
    gone.some(
      (entry) => entry.room === room.id && entry.nights.includes(night),
    );
  const isFull = (night: string) =>
    night < today || rooms.every((room) => isTaken(room, night));
  const fits = (room: ContactBookingRoom, count: number) =>
    count >= (room.fewest ?? 1) &&
    (room.sleeps === undefined || count <= room.sleeps);
  const isFree = (room: ContactBookingRoom, stay: ContactBookingStay) =>
    getNights(stay).every((night) => night >= today && !isTaken(room, night));
  const getLeast = (day: string) =>
    typeof minNights === "number" ? minNights : minNights(day);
  const isOpen = (stay: ContactBookingStay) =>
    countNights(stay) >= getLeast(stay.arrive) &&
    rooms.some((room) => isFree(room, stay));

  // The nights can come from an address, and a day can end meanwhile.
  const isOver = !!pickedArrive && pickedArrive < today;
  const arrive = isOver ? undefined : pickedArrive;
  const tooFew =
    arrive &&
    pickedLeave &&
    countNights({ arrive, leave: pickedLeave }) < getLeast(arrive)
      ? words.tooShort(getLeast(arrive), showWeekday(arrive))
      : "";
  const leave = arrive && !tooFew ? pickedLeave : undefined;
  const stay = arrive && leave ? { arrive, leave } : undefined;
  const nights = stay ? countNights(stay) : 0;
  const people = guests ?? 1;
  const free = stay ? rooms.filter((room) => isFree(room, stay)) : rooms;
  const fitting = free.filter((room) => fits(room, people));
  const picked = rooms.find((room) => room.id === roomId);
  // It may have gone since it was picked, here or in a new `rooms`.
  const room = picked && fitting.includes(picked) ? picked : undefined;
  // Once it doesn't fit, the others have to be there.
  const onlyRoom = isAlone && !!room && room.id === defaultRoom;
  const lost = !!picked && !!stay && !free.includes(picked);
  /** The total for a room as `getTotal` knows it. */
  const getKnown = ({ id, upTo }: ContactBookingRoom) =>
    getTotal && stay && upTo === undefined
      ? getTotal({ ...stay, nights, guests: people, room: id })
      : undefined;
  const known = room && getKnown(room);
  const total = known ?? (room ? nights * room.price : 0);
  /** It is only "from" while it is worked out from a price that is. */
  const isFrom = known === undefined && room?.from;
  const showRoomPrice = (entry: ContactBookingRoom) => {
    const all = getKnown(entry);
    return all === undefined
      ? showNightly(entry)
      : `${showPrice(all)}, ${words.nights(nights)}`;
  };

  /** The next stay as long as this one that somebody can have. */
  const other =
    stay && free.length === 0
      ? Array.from({ length: daysAhead }, (_, i) => ({
          arrive: addDays(stay.arrive, i + 1),
          leave: addDays(stay.leave, i + 1),
        })).find(
          (next) =>
            // On the same day of the week, so a weekend stays a weekend.
            (toTime(next.arrive) - toTime(stay.arrive)) % (7 * dayLength) ===
              0 && isOpen(next),
        )
      : undefined;

  const locked = status === "sending" || !!sent;
  const errors = {
    dates: missing,
    room: checked && stay && free.length > 0 && !room ? words.needsRoom : "",
    name: checked && !name.trim() ? words.needsName : "",
    email: checked && !isEmail(email.trim()) ? words.needsEmail : "",
  };

  const problem = !stay
    ? ""
    : lost && !sent
      ? words.justTaken(picked.name, free.length > 0)
      : free.length === 0
        ? words.noRoom
        : fitting.length === 0
          ? words.noRoomForGuests
          : "";

  /** Why the day can't be the end of the stay, or nothing. */
  function getObstacle(day: string, from = arrive) {
    if (!from) return;
    const next = { arrive: from, leave: day };
    if (getNights(next).some(isFull)) return words.across;
    const least = getLeast(from);
    if (countNights(next) < least) {
      return words.tooShort(least, showWeekday(from));
    }
  }

  /** Two days from the plain fields, where nothing has checked them yet. */
  function takeTyped(from: string, until: string) {
    const isRight = isDay(from) && from >= today && !isFull(from);
    setArrive(isRight ? from : undefined);
    setLeave(undefined);
    if (!isRight) {
      if (isDay(from)) setHint(from < today ? words.past : words.noRoom);
      return;
    }
    setMonth(from.slice(0, 7));
    setCursor(from);
    if (!until) return;
    const obstacle =
      isDay(until) &&
      until > from &&
      countNights({ arrive: from, leave: until }) <= 366
        ? getObstacle(until, from)
        : words.needsLeave;
    setHint(obstacle ?? "");
    if (!obstacle) setLeave(until);
  }

  // What someone did before the scripts were there still counts.
  useLayoutEffect(() => {
    const get = (field: string) =>
      root.current?.querySelector<HTMLInputElement>(field)?.value;
    const [typedName, typedEmail] = [get("[name=name]"), get("[name=email]")];
    if (typedName) setName(typedName);
    if (typedEmail) setEmail(typedEmail);
    const count = get("[name=guests]");
    if (count) setGuests(Number(count));
    const chosen = get("[name=room]:checked");
    if (chosen) setRoomId(chosen);
    const [from, until] = [get("[name=arrive]"), get("[name=leave]")];
    if (
      from !== undefined &&
      until !== undefined &&
      (from !== (defaultStay?.arrive ?? "") ||
        until !== (defaultStay?.leave ?? ""))
    ) {
      takeTyped(from, until);
    }
    // Only once: it is about the page as it came from the server.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (sent) confirmation.current?.focus({ preventScroll: true });
    if (!sent) return;
    const box = confirmation.current?.getBoundingClientRect();
    // Under a header that stays in view it can't be read either.
    if (box && (box.top < 96 || box.bottom > innerHeight)) {
      confirmation.current?.scrollIntoView({ block: "center" });
    }
  }, [sent]);

  // Only now can the calendar be used again, and so take the focus.
  useEffect(() => {
    if (!newToday) return;
    root.current
      ?.querySelector<HTMLElement>(`[data-day="${newToday}"]`)
      ?.focus({ preventScroll: true });
    line.current?.scrollIntoView({ block: "nearest" });
  }, [newToday]);

  function take(next: ContactBookingStay) {
    setArrive(next.arrive);
    setLeave(next.leave);
    setMonth(next.arrive.slice(0, 7));
    setCursor(next.arrive);
    setHint("");
    setMissing("");
    setPointed(undefined);
    setStatus("open");
    // A room lost on the old nights isn't news on the new ones.
    if (lost) setRoomId(undefined);
  }

  function pickDay(day: string) {
    if (locked) return;
    setCursor(day);
    setPointed(undefined);
    setMissing("");
    setStatus("open");
    if (arrive && !leave && day > arrive) {
      const obstacle = getObstacle(day);
      setHint(obstacle ?? "");
      if (!obstacle) setLeave(day);
      return;
    }
    if (isFull(day)) return;
    if (lost) setRoomId(undefined);
    setArrive(day);
    setLeave(undefined);
    setHint("");
  }

  function goTo(day: string) {
    const next = day < today ? today : day;
    setCursor(next);
    setMonth(next.slice(0, 7));
    // The day may be in a month that isn't there yet.
    requestAnimationFrame(() =>
      root.current
        ?.querySelector<HTMLElement>(`[data-day="${next}"]`)
        ?.focus({ preventScroll: true }),
    );
  }

  function onKeyDown(event: KeyboardEvent) {
    const day = (event.target as HTMLElement).dataset.day;
    if (!day || event.altKey || event.ctrlKey || event.metaKey) return;
    const column = columnOf(day);
    const inMonth = (count: number) => {
      const next = addMonths(day.slice(0, 7), count);
      const last = addDays(`${addMonths(next, 1)}-01`, -1);
      const same = `${next}-${day.slice(8)}`;
      return same > last ? last : same;
    };
    const steps: Record<string, () => string> = {
      ArrowLeft: () => addDays(day, -1),
      ArrowRight: () => addDays(day, 1),
      ArrowUp: () => addDays(day, -7),
      ArrowDown: () => addDays(day, 7),
      Home: () => addDays(day, -column),
      End: () => addDays(day, 6 - column),
      PageUp: () => inMonth(-1),
      PageDown: () => inMonth(1),
    };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    goTo(step());
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    if (isSending.current || sent) return;
    setChecked(true);
    const wrong = !stay
      ? `[data-day="${shownCursor}"]`
      : free.length === 0
        ? "[data-other]"
        : !room
          ? "[data-room]:enabled"
          : !name.trim()
            ? "[name=name]"
            : !isEmail(email.trim())
              ? "[name=email]"
              : "";
    if (!stay) {
      setMissing(
        arrive
          ? hint || tooFew || words.needsLeave
          : isOver
            ? words.past
            : words.needsDates,
      );
    }
    if (wrong || !stay || !room) {
      const field = root.current?.querySelector<HTMLElement>(wrong);
      if (!stay) {
        // What is missing is said over the month, so that has to be in view.
        field?.focus({ preventScroll: true });
        line.current?.scrollIntoView({ block: "nearest" });
        return;
      }
      (field ?? message.current)?.focus();
      return;
    }

    const request = {
      ...stay,
      nights,
      room: room.id,
      guests: people,
      name: name.trim(),
      email: email.trim(),
      total,
      trapped:
        (trap &&
          root.current?.querySelector<HTMLInputElement>("[data-trap]")
            ?.value) ||
        undefined,
    };
    isSending.current = true;
    // The fields can't be used while it waits, so the button takes the focus.
    button.current?.focus({ preventScroll: true });
    setStatus("sending");
    try {
      const answer = await onRequest(request);
      setStatus("open");
      if (answer === "taken") {
        setGone((before) => [
          ...before,
          { room: request.room, nights: getNights(request) },
        ]);
        setChecked(false);
        requestAnimationFrame(() => message.current?.focus());
      } else if (answer) {
        setNewToday(answer.today);
        setMissing(words.past);
        setCursor(answer.today);
        setMonth(answer.today.slice(0, 7));
      } else {
        setSent({
          ...request,
          roomName: room.name,
          image: room.image,
          price: room.price,
          from: isFrom,
          upTo: room.upTo,
        });
      }
    } catch {
      setStatus("failed");
    } finally {
      isSending.current = false;
    }
  }

  const start = weekStart === "sunday" ? 0 : 1;
  function columnOf(day: string) {
    return (new Date(toTime(day)).getUTCDay() - start + 7) % 7;
  }
  const first = `${month}-01`;
  const length = countNights({
    arrive: first,
    leave: `${addMonths(month, 1)}-01`,
  });
  const lead = columnOf(first);
  const weeks = Array.from(
    { length: Math.ceil((lead + length) / 7) },
    (_, week) =>
      Array.from({ length: 7 }, (_, column) => {
        const index = week * 7 + column - lead;
        return index >= 0 && index < length ? addDays(first, index) : undefined;
      }),
  );
  const shownCursor = cursor.startsWith(month)
    ? cursor
    : today.startsWith(month)
      ? today
      : first;
  const end = leave ?? (arrive && pointed && pointed > arrive ? pointed : "");

  const open = shortcuts.filter(isOpen);
  const shortcut = open.find(
    (entry) => entry.arrive === arrive && entry.leave === leave,
  );
  const monthTitle = show(first, { month: "long", year: "numeric" });
  const progress =
    hint ||
    (isOver ? words.past : tooFew) ||
    (stay
      ? words.stay(showShort(stay.arrive), showShort(stay.leave))
      : arrive
        ? words.pickLeave(showShort(arrive))
        : words.pickArrive);

  return (
    <section
      {...props}
      ref={root}
      aria-labelledby={`${id}-title`}
      className={cn(
        "bg-background px-4 pt-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        className,
      )}
    >
      <form
        action={action}
        method="post"
        // The browser checks it until the scripts can.
        noValidate={ready}
        onSubmit={send}
        className="mx-auto w-full max-w-7xl"
      >
        <Heading
          id={`${id}-title`}
          className="text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl"
        >
          {title}
        </Heading>
        {description && (
          <p
            className={cn(
              "mt-3 max-w-[60ch] text-lg text-pretty wrap-anywhere md:mt-4",
              // It keeps its place, so the answer doesn't jump.
              sent && "invisible",
            )}
          >
            {typeof description === "function"
              ? description(room?.name)
              : description}
          </p>
        )}

        <div className="mt-8 grid items-start gap-x-6 gap-y-10 md:mt-10 lg:grid-cols-12 xl:mt-12 xl:gap-x-8">
          {action && !ready && (
            // Plain fields in place of the calendar where scripts are off.
            // Hidden, they carry the nights that were picked at the start.
            <div className="hidden min-w-0 gap-4 sm:grid-cols-2 lg:col-span-7 noscript:grid">
              <TextField
                type="date"
                name="arrive"
                label={words.arriveField}
                min={today}
                defaultValue={defaultStay?.arrive}
                required
              />
              <TextField
                type="date"
                name="leave"
                label={words.leaveField}
                min={addDays(today, 1)}
                defaultValue={defaultStay?.leave}
                required
              />
            </div>
          )}
          <div
            inert={locked}
            className={cn("min-w-0 lg:col-span-7", action && "noscript:hidden")}
          >
            {open.length > 0 && (
              <ChoiceChips
                aria-labelledby={`${id}-title`}
                options={open.map(({ label }) => ({ value: label, label }))}
                value={shortcut ? [shortcut.label] : []}
                onValueChange={([label]) => {
                  const next = open.find((entry) => entry.label === label);
                  if (next) take(next);
                }}
                className="mb-8"
              />
            )}

            <div className="flex items-center justify-between gap-4">
              <p
                id={`${id}-month`}
                aria-live="polite"
                className="text-xl font-semibold xl:text-2xl"
              >
                {monthTitle}
              </p>
              <div className="-mr-2 flex">
                {([-1, 1] as const).map((step) => (
                  <IconButton
                    key={step}
                    type="button"
                    variant="ghost"
                    size="lg"
                    label={step < 0 ? words.previous : words.next}
                    // Stays focusable, or the last press would lose the focus.
                    aria-disabled={step < 0 && month <= today.slice(0, 7)}
                    onClick={() => {
                      if (step < 0 && month <= today.slice(0, 7)) return;
                      setMonth(addMonths(month, step));
                    }}
                    className="aria-disabled:opacity-40"
                  >
                    <svg
                      aria-hidden
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-5"
                    >
                      <path d={step < 0 ? "m12 4-6 6 6 6" : "m8 4 6 6-6 6"} />
                    </svg>
                  </IconButton>
                ))}
              </div>
            </div>
            <p
              ref={line}
              role="status"
              className={cn(
                "mt-1 min-h-12 scroll-mt-24 scroll-mb-32 text-base text-pretty md:min-h-6",
                errors.dates && "text-destructive",
              )}
            >
              {errors.dates || progress}
            </p>

            {/* Room for six weeks, so nothing below moves with the month. */}
            <div className="min-h-104 md:min-h-116 xl:min-h-128">
              <table
                role="grid"
                aria-label={`${words.calendar}, ${monthTitle}`}
                onKeyDown={onKeyDown}
                onPointerLeave={() => setPointed(undefined)}
                className="mt-4 w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-1"
              >
                <thead>
                  <tr>
                    {Array.from({ length: 7 }, (_, i) => {
                      // 3 January 2027 was a Sunday.
                      const day = addDays("2027-01-03", start + i);
                      return (
                        <th
                          key={i}
                          scope="col"
                          aria-label={showWeekday(day)}
                          className="pb-1 text-sm font-medium text-muted-foreground"
                        >
                          {show(day, { weekday: "short" })}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {weeks.map((week, index) => (
                    <tr key={index} className="h-14 md:h-16 xl:h-18">
                      {week.map((day, column) => {
                        if (!day) return <td key={column} />;
                        const past = day < today;
                        const full = isFull(day);
                        const isArrive = day === arrive;
                        const isLeave = day === leave;
                        const between =
                          !!arrive && !!end && day > arrive && day < end;
                        const canLeave =
                          !!arrive &&
                          !leave &&
                          day > arrive &&
                          !getObstacle(day);
                        const note = past ? undefined : dayNote?.(day);
                        const label = [
                          show(day, {
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                          }),
                          isArrive && words.arrive,
                          isLeave && words.leave,
                          full &&
                            !past &&
                            (canLeave ? words.leaveOnly : words.full),
                          note?.label,
                        ];
                        return (
                          <td
                            key={column}
                            aria-selected={isArrive || isLeave || between}
                            className={cn(
                              "p-0",
                              (between ||
                                (isArrive && !!end) ||
                                (day === end && !!arrive)) &&
                                "bg-secondary",
                              isArrive && "rounded-l-lg",
                              day === end && "rounded-r-lg",
                            )}
                          >
                            <button
                              type="button"
                              data-day={day}
                              tabIndex={day === shownCursor ? 0 : -1}
                              aria-label={label.filter(Boolean).join(", ")}
                              aria-disabled={past || (full && !canLeave)}
                              aria-current={day === today ? "date" : undefined}
                              onClick={() => pickDay(day)}
                              onFocus={() => setCursor(day)}
                              onPointerEnter={(event) => {
                                if (event.pointerType === "mouse" && canLeave) {
                                  setPointed(day);
                                } else setPointed(undefined);
                              }}
                              className={cn(
                                "flex h-14 w-full cursor-pointer touch-manipulation flex-col items-center justify-center rounded-lg text-base tabular-nums transition-colors duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:duration-150 md:h-16 xl:h-18",
                                isArrive || isLeave
                                  ? "bg-primary text-primary-foreground focus-visible:outline-offset-2"
                                  : past || (full && !canLeave)
                                    ? "cursor-default text-muted-foreground"
                                    : "hover:bg-accent hover:text-accent-foreground",
                                past && "opacity-50",
                              )}
                            >
                              <span
                                className={cn(
                                  "font-semibold",
                                  (past || full) && "font-normal",
                                  full && !past && "line-through",
                                  day === today &&
                                    "underline underline-offset-4",
                                )}
                              >
                                {Number(day.slice(8))}
                              </span>
                              {note && (
                                <span
                                  className={cn(
                                    "text-sm",
                                    !isArrive &&
                                      !isLeave &&
                                      "text-muted-foreground",
                                  )}
                                >
                                  {note.text}
                                </span>
                              )}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              {dayNote && dayNoteLabel && (
                <p className="mt-2 text-sm text-muted-foreground">
                  {dayNoteLabel}
                </p>
              )}
            </div>
          </div>

          {sent ? (
            <div className="min-w-0 pb-12 transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150 md:pb-0 lg:col-span-4 lg:col-start-9 starting:opacity-0">
              {sent.image && (
                <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-muted [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover">
                  {sent.image}
                </div>
              )}
              <p
                ref={confirmation}
                tabIndex={-1}
                className="mt-6 text-2xl font-semibold text-balance wrap-anywhere outline-none"
              >
                {words.sent(sent.roomName, showWeekday(sent.arrive))}
              </p>
              <p className="mt-3 text-base text-pretty tabular-nums">
                {words.stay(showShort(sent.arrive), showShort(sent.leave))}
                {", "}
                {words.nights(sent.nights)}
                {", "}
                {sent.upTo === undefined
                  ? showPrice(sent.total, sent.from)
                  : showNightly(sent)}
              </p>
              <Button
                type="button"
                variant="secondary"
                className="mt-6"
                onClick={() => {
                  setSent(undefined);
                  setRoomId(undefined);
                  setIsAlone(false);
                  setArrive(undefined);
                  setLeave(undefined);
                  setChecked(false);
                  goTo(sent.arrive);
                }}
              >
                {words.again}
              </Button>
            </div>
          ) : (
            <div className="min-w-0 lg:col-span-5">
              <div inert={locked} className="flex flex-col gap-8">
                <NumberStepper
                  name="guests"
                  label={words.guests}
                  min={1}
                  max={maxGuests}
                  value={guests}
                  onValueChange={setGuests}
                  className="w-40"
                />
                <fieldset
                  className="min-w-0"
                  aria-describedby={problem ? `${id}-problem` : undefined}
                >
                  <legend className="text-sm font-medium">{words.rooms}</legend>
                  <div
                    ref={message}
                    id={`${id}-problem`}
                    tabIndex={-1}
                    role="alert"
                    className="text-base text-pretty outline-none not-empty:mt-2"
                  >
                    {problem || errors.room}
                  </div>
                  {other && (
                    <Button
                      type="button"
                      variant="secondary"
                      data-other
                      className={cn(
                        "mt-3 max-w-full px-4",
                        action && "noscript:hidden",
                      )}
                      onClick={() => {
                        take(other);
                        // The button leaves with the problem.
                        goTo(other.arrive);
                      }}
                    >
                      {words.otherNights(
                        showShort(other.arrive),
                        showShort(other.leave),
                      )}
                    </Button>
                  )}
                  <div className="mt-3 flex flex-col gap-2">
                    {rooms.map((entry) => {
                      if (people < (entry.fewest ?? 1)) return null;
                      const isGone = !free.includes(entry);
                      const small = !fits(entry, people);
                      return (
                        <label
                          key={entry.id}
                          className={cn(
                            "group -mx-2 grid scroll-mb-32 grid-cols-[6rem_minmax(0,1fr)_auto] items-center gap-4 rounded-xl p-2 transition-colors duration-(--duration) ease-(--ease) has-focus-visible:outline-2 has-focus-visible:outline-ring motion-reduce:duration-150",
                            isGone || small
                              ? cn(
                                  "cursor-not-allowed text-muted-foreground",
                                  action &&
                                    "noscript:cursor-pointer noscript:text-foreground",
                                )
                              : "cursor-pointer hover:bg-muted has-checked:bg-secondary",
                            onlyRoom &&
                              entry !== room &&
                              "hidden noscript:grid",
                          )}
                        >
                          <span
                            className={cn(
                              "relative aspect-square overflow-hidden rounded-lg bg-muted [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover",
                              (isGone || small) && "opacity-50",
                              action && "noscript:opacity-100",
                            )}
                          >
                            {entry.image}
                          </span>
                          <span className="min-w-0 text-base wrap-anywhere">
                            <span className="block font-semibold">
                              {entry.name}
                            </span>
                            {entry.detail && (
                              <span className="block text-pretty">
                                {entry.detail}
                              </span>
                            )}
                            <span className="mt-1 block text-sm text-muted-foreground tabular-nums">
                              {isGone || small ? (
                                <>
                                  <span
                                    className={cn(action && "noscript:hidden")}
                                  >
                                    {isGone
                                      ? words.taken
                                      : words.sleeps(entry.sleeps ?? 1)}
                                  </span>
                                  {action && !ready && (
                                    <span className="hidden noscript:inline">
                                      {showRoomPrice(entry)}
                                    </span>
                                  )}
                                </>
                              ) : (
                                showRoomPrice(entry)
                              )}
                            </span>
                          </span>
                          <input
                            type="radio"
                            data-room
                            name="room"
                            required={!ready}
                            value={entry.id}
                            // Without scripts it can't follow other nights or
                            // guests, so every room stays open to them.
                            checked={
                              (ready || !action ? room : picked) === entry
                            }
                            disabled={(ready || !action) && (isGone || small)}
                            onChange={() => {
                              setRoomId(entry.id);
                              setStatus("open");
                            }}
                            className="mr-2 size-5 cursor-[inherit] appearance-none rounded-full border border-muted-foreground bg-card outline-none checked:border-[6px] checked:border-primary disabled:opacity-50 forced-colors:appearance-auto"
                          />
                        </label>
                      );
                    })}
                  </div>
                  {onlyRoom && (
                    <Button
                      type="button"
                      variant="secondary"
                      className="mt-3 noscript:hidden"
                      onClick={(event) => {
                        // The button leaves, so the focus goes to the choice.
                        event.currentTarget
                          .closest("fieldset")
                          ?.querySelector<HTMLElement>("[data-room]:checked")
                          ?.focus({ preventScroll: true });
                        setIsAlone(false);
                      }}
                    >
                      {words.change}
                    </Button>
                  )}
                </fieldset>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    name="name"
                    required={!ready}
                    requiredMark={false}
                    label={words.name}
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    error={errors.name}
                    className="scroll-mb-32"
                  />
                  <TextField
                    name="email"
                    required={!ready}
                    requiredMark={false}
                    type="email"
                    label={words.email}
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    error={errors.email}
                    className="scroll-mb-32"
                  />
                </div>
              </div>

              {trap && (
                // Out of sight, of the Tab key and of screen readers. Bots skip
                // what isn't displayed at all.
                <div aria-hidden className="sr-only">
                  <label>
                    Leave this empty
                    <input
                      data-trap
                      name={trap}
                      tabIndex={-1}
                      autoComplete="off"
                      // 1Password, LastPass and Bitwarden.
                      data-1p-ignore
                      data-lpignore="true"
                      data-bwignore
                    />
                  </label>
                </div>
              )}

              {/* On a phone the sum and the button stay at hand. */}
              <div className="mt-8 max-md:sticky max-md:bottom-0 max-md:z-10 max-md:-mx-4 max-md:border-t max-md:border-border max-md:bg-background max-md:px-4 max-md:pt-3 max-md:pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
                <p
                  role="alert"
                  className="text-base text-pretty text-destructive not-empty:mb-3"
                >
                  {status === "failed" && words.failed}
                </p>
                <div className="flex items-center justify-between gap-4">
                  <p
                    className={cn(
                      "min-w-0 tabular-nums",
                      // Without scripts it can't follow what is picked.
                      action && "noscript:hidden",
                    )}
                  >
                    {room && stay ? (
                      <>
                        <span
                          className={cn(
                            "block leading-tight font-semibold",
                            room.upTo === undefined
                              ? "text-2xl"
                              : "text-base md:text-xl",
                          )}
                        >
                          {room.upTo === undefined
                            ? showPrice(total, isFrom)
                            : showRange(room.price, room.upTo)}
                        </span>
                        <span className="block text-sm text-muted-foreground">
                          {room.upTo === undefined ? (
                            `${words.nights(nights)}, ${words.included}`
                          ) : (
                            <>
                              {words.perNight}
                              <span className="max-md:hidden">
                                , {words.included}
                              </span>
                            </>
                          )}
                        </span>
                      </>
                    ) : (
                      <span className="block text-base text-pretty text-muted-foreground">
                        {stay
                          ? words.nights(nights)
                          : arrive
                            ? words.pickLeave(showShort(arrive))
                            : words.pickArrive}
                      </span>
                    )}
                  </p>
                  <Button
                    ref={button}
                    type="submit"
                    size="lg"
                    loading={status === "sending"}
                    loadingLabel={words.sending}
                    // Without an `action` a press would only reload the page, so
                    // it waits for the scripts. That is short, and it doesn't show.
                    disabled={!ready && !action}
                    aria-describedby={note ? `${id}-note` : undefined}
                    className="ml-auto shrink-0 px-4 disabled:cursor-pointer disabled:opacity-100 md:px-6"
                  >
                    {ready || !action ? (
                      words.ask(room?.name)
                    ) : (
                      <>
                        <span className="noscript:hidden">
                          {words.ask(room?.name)}
                        </span>
                        <span className="hidden noscript:inline">
                          {words.ask()}
                        </span>
                      </>
                    )}
                  </Button>
                </div>
                {note && (
                  <p
                    id={`${id}-note`}
                    className="mt-3 text-sm text-pretty wrap-anywhere text-muted-foreground"
                  >
                    {note}
                  </p>
                )}
                {!action && noScript && (
                  <noscript>
                    <div className="mt-3 text-base text-pretty">{noScript}</div>
                  </noscript>
                )}
              </div>
            </div>
          )}
        </div>
      </form>
    </section>
  );
}
