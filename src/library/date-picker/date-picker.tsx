"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "h-9 text-sm pointer-coarse:text-base",
  md: "h-11 text-base",
  lg: "h-13 text-lg",
};

/** Where what is said about the days goes. */
const lines = {
  below: { line: "mt-1.5 min-h-5", said: "", calm: "" },
  over: {
    line: "pointer-events-none absolute inset-x-0 top-full z-10 mt-1.5 noscript:static",
    said: "w-fit max-w-full rounded-lg border border-border bg-popover px-3 py-2 shadow-base",
    calm: "not-group-has-[input:focus]/picker:sr-only",
  },
  "lg:over": {
    line: "mt-1.5 min-h-5 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-full lg:z-10 lg:min-h-0 lg:noscript:static",
    said: "lg:w-fit lg:max-w-full lg:rounded-lg lg:border lg:border-border lg:bg-popover lg:px-3 lg:py-2 lg:shadow-base",
    calm: "lg:not-group-has-[input:focus]/picker:sr-only",
  },
};

const words = {
  open: "Open the calendar",
  calendar: "Calendar",
  start: "First day",
  end: "Last day",
  previous: "Previous month",
  next: "Next month",
  month: "Month",
  year: "Year",
  today: "Today",
  clear: "Clear",
  close: "Close",
  /** Between the two days of a range. */
  to: "to",
  pickStart: "Pick the first day",
  pickEnd: (start: string) => `${start}. Now the last day.`,
  closed: "closed",
  unclear: (example: string) => `That isn’t a day. Try ${example}.`,
  twoDays: (example: string) =>
    `That could mean more than one day. Try ${example}.`,
  tooEarly: (min: string) => `The first day you can pick is ${min}.`,
  tooLate: (max: string) => `The last day you can pick is ${max}.`,
  isClosed: (day: string) => `${day} is closed.`,
  backwards: "The last day is before the first.",
  tooShort: (nights: number) =>
    `${nights === 1 ? "One night" : `${nights} nights`} at least.`,
  tooLong: (nights: number) =>
    `${nights === 1 ? "One night" : `${nights} nights`} at most.`,
};

export type DatePickerTexts = typeof words;

export interface DatePickerProps extends Omit<
  ComponentProps<"input">,
  | "value"
  | "defaultValue"
  | "onChange"
  | "type"
  | "size"
  | "min"
  | "max"
  | "step"
  | "children"
> {
  /** What the day is for. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** The label of the last day of a range. `label` is then over the first day only, and `aria-label` names the two together. */
  endLabel?: ReactNode;
  /** The field of the last day, such as to focus it. `ref` is the first. */
  endRef?: Ref<HTMLInputElement>;
  /** The day, such as "2027-06-18", when the parent keeps it. Empty means none. */
  value?: string;
  /** The day it starts with. */
  defaultValue?: string;
  /** Asks for a first and a last day. */
  range?: boolean;
  /** The last day of a range, when the parent keeps it. */
  endValue?: string;
  /** The last day it starts with. */
  defaultEndValue?: string;
  /** Called with the day, and with the last day of a range. Empty while there is none. */
  onValueChange?: (value: string, endValue: string) => void;
  /** The name of the last day in a form. `name` is the first. */
  endName?: string;
  /** The first day people can pick. */
  min?: string;
  /** The last day people can pick. */
  max?: string;
  /** The fewest nights in a range. With 1, both days can't be the same. */
  minNights?: number;
  /** The most nights in a range. */
  maxNights?: number;
  /** Days nobody can pick, such as Sundays. A range may run over them. */
  isClosed?: (day: string) => boolean;
  /** The language, such as "en-GB". It decides the order of day and month. The visitor's own, if left out. */
  locale?: string;
  /** The day the week starts with, 0 for Sunday. It follows the language, if left out. */
  weekStart?: 0 | 1 | 6;
  /** Today, such as "2027-06-18". The visitor's own, if left out. */
  today?: string;
  /** Help shown under the field, until there is a day. An error takes its place. */
  hint?: ReactNode;
  /** What's wrong. A new one shakes the field once. */
  error?: string;
  /** The line for the day in words, the hint and what's wrong. `below` always keeps its room. `over` takes none: it lies over what is below, and only errors stay when nobody is in the field. `lg:over` does that from 1024 pixels up. */
  messages?: keyof typeof lines;
  /** Shows a star after the label when `required` is set. Turn it off where `required` comes and goes. */
  requiredMark?: boolean;
  /** How tall the field is. */
  size?: "sm" | "md" | "lg";
  /** Any of the words, to change or translate them. */
  texts?: Partial<DatePickerTexts>;
  /** Styles the outer element. The rest of the props go to the text field. */
  className?: string;
}

type Pair = readonly [string, string];

const subscribeToNothing = () => () => {};
const subscribeToLanguage = (change: () => void) => {
  addEventListener("languagechange", change);
  return () => removeEventListener("languagechange", change);
};

export function DatePicker({
  label,
  endLabel,
  endRef,
  value,
  defaultValue = "",
  range = false,
  endValue,
  defaultEndValue = "",
  onValueChange,
  name,
  endName,
  min,
  max,
  minNights = 0,
  maxNights = Infinity,
  isClosed,
  locale: givenLocale,
  weekStart: givenWeekStart,
  today: givenToday,
  hint,
  error,
  messages = "below",
  requiredMark = true,
  size = "md",
  texts,
  className,
  id,
  ref,
  form,
  disabled,
  required,
  placeholder,
  onBlur,
  onKeyDown,
  "aria-describedby": describedBy,
  "aria-label": ariaLabel,
  ...props
}: DatePickerProps) {
  const ownId = useId();
  const inputId = id ?? ownId;
  const messageId = `${ownId}-message`;
  const labelId = `${ownId}-label`;
  const endLabelId = `${ownId}-end-label`;
  const popupId = `${ownId}-calendar`;
  const hasTwoLabels = range && !!endLabel;
  const text = {
    ...words,
    // The calendar calls the two days what the fields call them.
    ...(hasTwoLabels && typeof label === "string" && { start: label }),
    ...(hasTwoLabels && typeof endLabel === "string" && { end: endLabel }),
    ...texts,
  };

  /** False in the server's HTML, and until the scripts have taken over. */
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const visitorLocale = useSyncExternalStore(
    subscribeToLanguage,
    () => navigator.language,
    () => "en-GB",
  );
  const locale = givenLocale ?? visitorLocale;
  const today = givenToday ?? (ready ? getToday() : "2027-01-01");

  const box = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLInputElement>(null);
  const last = useRef<HTMLInputElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => first.current as HTMLInputElement, []);
  useImperativeHandle(
    endRef,
    () => (range ? last.current : null) as HTMLInputElement,
    [range],
  );

  const [own, setOwn] = useState<Pair>([defaultValue, defaultEndValue]);
  const days: Pair = [value ?? own[0], range ? (endValue ?? own[1]) : ""];
  const [initial] = useState(days);
  /** What stands in the fields, where that isn't just the day. */
  const [drafts, setDrafts] = useState<readonly (string | undefined)[]>([]);
  /** Whether to say what is wrong. Not while somebody is still typing. */
  const [checked, setChecked] = useState<readonly boolean[]>([false, false]);

  const write = (day: string) => (day ? formatDay(day, locale, "short") : "");
  const writeOut = (day: string, style: "medium" | "long" = "medium") =>
    formatDay(day, locale, style);

  // The first day has to leave room for the nights after it.
  const lastStart = range && max ? addDays(max, -minNights) : max;

  function getProblem(day: string, latest = max) {
    if (min && day < min) return text.tooEarly(writeOut(min));
    if (latest && day > latest) return text.tooLate(writeOut(latest));
    if (isClosed?.(day)) return text.isClosed(writeOut(day));
    return "";
  }

  /** Why nobody can stay from one day to the other. */
  function getNightProblem(from: string, until: string) {
    const nights = countNights(from, until);
    if (nights < minNights) return text.tooShort(minNights);
    return nights > maxNights ? text.tooLong(maxNights) : "";
  }

  /** The days that these words mean, and what is wrong with them. */
  function read(typed: Pair) {
    const problems = ["", ""];
    const found = typed.map((each, at) => {
      if (!each.trim() || (at === 1 && !range)) return "";
      const day = parseDay(each, locale, { today, min, max });
      const say = day === "" ? text.twoDays : text.unclear;
      problems[at] = day
        ? getProblem(day, at === 0 ? lastStart : max)
        : say(write(today));
      return day && !problems[at] ? day : "";
    });
    if (found[0] && found[1]) {
      problems[1] =
        found[1] < found[0]
          ? text.backwards
          : getNightProblem(found[0], found[1]);
      if (problems[1]) found[1] = "";
    }
    return { found, problems };
  }

  const shown: [string, string] = [write(days[0]), write(days[1])];
  // The last day comes second, because it depends on what the first one shows.
  for (const at of [0, 1]) {
    const draft = drafts[at];
    if (draft === undefined) continue;
    const next: [string, string] = [...shown];
    next[at] = draft;
    // What is seen is always what is sent. When the parent has another day by
    // now, or none, that counts.
    if (read(next).found[at] === days[at]) shown[at] = draft;
  }
  const { problems } = read(shown);

  function change(next: Pair) {
    if (next[0] === days[0] && next[1] === days[1]) return;
    setOwn(next);
    onValueChange?.(next[0], next[1]);
  }

  function type(at: number, typed: string) {
    const next: [string, string] = [...shown];
    next[at] = typed;
    const { found, problems: now } = read(next);
    // Both, because the last day depends on the first.
    setDrafts(range ? next : [typed]);
    if (!now[at]) setChecked(checked.map((was, each) => each !== at && was));
    change([found[0], found[1]]);
  }

  function leaveField(at: number) {
    setChecked(checked.map((was, each) => each === at || was));
    // Written properly, now that nobody is typing.
    setDrafts(
      drafts.map((draft, each) => (problems[each] ? draft : undefined)),
    );
  }

  function pick(next: Pair) {
    setDrafts([]);
    setChecked([false, false]);
    change(next);
  }

  // The browser holds the form back, and says why.
  useEffect(() => {
    first.current?.setCustomValidity(problems[0]);
    last.current?.setCustomValidity(problems[1]);
  });

  // What was typed before the scripts came is in the field, but not here.
  const early = useRef<[string, string]>(null);
  const keepEarly = useEffectEvent(() => {
    const typed: [string, string] = [
      first.current?.value ?? "",
      last.current?.value ?? "",
    ];
    if (typed[0] !== shown[0] || (range && typed[1] !== shown[1])) {
      early.current = typed;
    }
  });
  useLayoutEffect(() => keepEarly(), []);
  const adopt = useEffectEvent(() => {
    const typed = early.current;
    if (!typed) return;
    early.current = null;
    const { found } = read(typed);
    setDrafts(typed);
    change([found[0], found[1]]);
  });
  // Only now, because the visitor's own order of day and month is known now.
  useLayoutEffect(() => {
    if (ready) adopt();
  }, [ready]);

  const reset = useEffectEvent(() => pick(initial));
  useEffect(() => {
    const owner = first.current?.form;
    let timer: ReturnType<typeof setTimeout>;
    // Later, because the page may still call the reset off.
    function onReset(event: Event) {
      timer = setTimeout(() => {
        if (!event.defaultPrevented) reset();
      });
    }
    owner?.addEventListener("reset", onReset);
    return () => {
      clearTimeout(timer);
      owner?.removeEventListener("reset", onReset);
    };
  }, [form]);

  // An error that is there from the start doesn't shake.
  const lastError = useRef(error);
  useEffect(() => {
    if (error && error !== lastError.current) shake(box.current);
    lastError.current = error;
  }, [error]);

  const [open, setOpen] = useState(false);
  /** The calendar is made when it is first needed, and stays. */
  const [wasOpen, setWasOpen] = useState(false);
  /** A key opens and closes it at once. */
  const byKey = useRef(false);
  /** The month that is shown and the day the arrow keys start from. */
  const [cursor, setCursor] = useState("");

  function toggle(next: boolean, key = false) {
    if (next === open) return;
    byKey.current = key;
    setOpen(next);
    if (!next) return;
    setWasOpen(true);
    setCursor(clamp(days[0] || today, min, max));
  }

  const isInstant = useEffectEvent(() => byKey.current);
  const leave = useEffectEvent(() => toggle(false));
  useLayoutEffect(() => {
    const element = popup.current;
    const anchor = box.current;
    if (!element || !anchor || !open) return;
    element.toggleAttribute("data-instant", isInstant());
    if (!element.matches(":popover-open")) element.showPopover();
    const follow = () => place(element, anchor);
    follow();
    focusDay(element);
    const seen = new IntersectionObserver(([entry]) => {
      // On a phone it lies at the bottom, wherever the field is.
      if (!entry.isIntersecting && !isSheet()) leave();
    });
    seen.observe(anchor);
    const onBack = () => leave();
    addEventListener("scroll", follow, { capture: true, passive: true });
    addEventListener("resize", follow);
    addEventListener("popstate", onBack);
    return () => {
      seen.disconnect();
      removeEventListener("scroll", follow, { capture: true });
      removeEventListener("resize", follow);
      removeEventListener("popstate", onBack);
      element.toggleAttribute("data-instant", isInstant());
      const focused = document.activeElement;
      const hadFocus =
        !focused || focused === document.body || element.contains(focused);
      if (element.matches(":popover-open")) element.hidePopover();
      if (hadFocus) {
        anchor.querySelector("button")?.focus({ preventScroll: true });
      }
    };
  }, [open]);

  const problem =
    (checked[0] && problems[0]) || (checked[1] && problems[1]) || "";
  const message = error || problem;
  const written =
    days[0] && days[1]
      ? `${writeOut(days[0])} ${text.to} ${writeOut(days[1])}`
      : days[0] || days[1]
        ? writeOut(days[0] || days[1])
        : "";

  /** What a field is called where no label of its own says it. */
  const getName = (at: 0 | 1) => {
    if (!range) return ariaLabel;
    if (hasTwoLabels && (at === 1 || label)) return;
    return at === 0 ? text.start : text.end;
  };

  const field = (at: 0 | 1) => (
    <input
      autoComplete="off"
      // Figures are enough: 18062027 is read too.
      inputMode="numeric"
      enterKeyHint="done"
      placeholder={placeholder ?? getPattern(locale)}
      {...(at === 0 ? props : undefined)}
      ref={at === 0 ? first : last}
      id={at === 0 ? inputId : `${ownId}-end`}
      form={form}
      type="text"
      value={shown[at]}
      disabled={disabled}
      // Without scripts this field is hidden, and would hold the form back.
      required={ready && required}
      onChange={(event) => type(at, event.target.value)}
      onBlur={(event) => {
        if (at === 0) onBlur?.(event);
        leaveField(at);
      }}
      onKeyDown={(event) => {
        if (at === 0) onKeyDown?.(event);
        if (event.defaultPrevented) return;
        // The form is sent with what it says now, so that is checked first.
        if (event.key === "Enter") leaveField(at);
        if (event.key !== "ArrowDown") return;
        event.preventDefault();
        toggle(true, true);
      }}
      role="combobox"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={popupId}
      aria-label={getName(at)}
      aria-invalid={message ? true : undefined}
      aria-describedby={joinIds(describedBy, messageId)}
      className="h-full min-w-0 flex-1 basis-0 bg-transparent tabular-nums placeholder:text-muted-foreground focus:outline-hidden disabled:cursor-not-allowed"
    />
  );

  const Group = range ? "fieldset" : "div";
  const star = required && requiredMark && <span aria-hidden> *</span>;
  const labelText = (
    <>
      {label}
      {star}
    </>
  );
  const { line, said, calm } = lines[messages];

  return (
    <Group
      className={cn(
        "group/picker relative w-full min-w-0 text-start",
        className,
      )}
      aria-label={range && (!label || hasTwoLabels) ? ariaLabel : undefined}
    >
      {hasTwoLabels && (
        // Built like the fields below, so each label stands over its own.
        <div className="mb-1.5 flex items-end gap-1.5 border-x border-transparent ps-3 text-sm font-medium max-[22.5rem]:gap-0.5 max-[22.5rem]:ps-2 noscript:gap-2 noscript:border-0 noscript:ps-0">
          <label
            id={labelId}
            htmlFor={inputId}
            className="relative -inset-s-3 min-w-0 max-[22.5rem]:-inset-s-2 flex-1 basis-0 wrap-anywhere noscript:inset-s-0"
          >
            {label}
            {label && star}
          </label>
          <span aria-hidden className="invisible font-normal noscript:hidden">
            {text.to}
          </span>
          <label
            id={endLabelId}
            htmlFor={`${ownId}-end`}
            className="min-w-0 flex-1 basis-0 wrap-anywhere"
          >
            {endLabel}
            {star}
          </label>
          <span aria-hidden className="w-11 shrink-0 noscript:hidden" />
        </div>
      )}
      {label &&
        !hasTwoLabels &&
        (range ? (
          <legend className="mb-1.5 text-sm font-medium wrap-anywhere">
            {labelText}
          </legend>
        ) : (
          <label
            id={labelId}
            htmlFor={inputId}
            className="mb-1.5 block text-sm font-medium wrap-anywhere"
          >
            {labelText}
          </label>
        ))}
      {!ready && (
        // Plain fields where scripts are off. Hidden, they hold the days that
        // are sent before the scripts have come.
        <div className="hidden gap-2 noscript:flex">
          {([0, 1] as const).slice(0, range ? 2 : 1).map((at) => (
            <input
              key={at}
              type="date"
              name={at === 0 ? name : endName}
              form={form}
              min={min}
              max={max}
              required={required}
              disabled={disabled}
              defaultValue={days[at]}
              aria-label={getName(at)}
              aria-labelledby={
                at === 1
                  ? hasTwoLabels
                    ? endLabelId
                    : undefined
                  : label && (!range || hasTwoLabels)
                    ? labelId
                    : undefined
              }
              className="h-11 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-base text-card-foreground focus:border-foreground focus:outline-hidden"
            />
          ))}
        </div>
      )}
      {ready && name && (
        <input
          type="hidden"
          name={name}
          form={form}
          value={days[0]}
          disabled={disabled}
        />
      )}
      {ready && range && endName && (
        <input
          type="hidden"
          name={endName}
          form={form}
          value={days[1]}
          disabled={disabled}
        />
      )}
      <div
        ref={box}
        className={cn(
          "flex items-center gap-1.5 rounded-lg border border-input bg-card ps-3 text-card-foreground transition-colors duration-(--duration) ease-(--ease) has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50 has-[input:focus]:border-foreground motion-reduce:duration-150 noscript:hidden",
          // Two whole dates have to fit on the narrowest phone.
          range && "max-[22.5rem]:gap-0.5 max-[22.5rem]:ps-2",
          message && "not-has-[input:focus]:border-destructive",
          sizes[size],
        )}
      >
        {field(0)}
        {range && (
          <>
            <span aria-hidden className="text-sm text-muted-foreground">
              {text.to}
            </span>
            {field(1)}
          </>
        )}
        <button
          type="button"
          popoverTarget={popupId}
          aria-label={text.open}
          aria-haspopup="dialog"
          aria-expanded={open}
          disabled={disabled}
          onClick={(event) => {
            // Its own click, so it can tell a key from a finger.
            event.preventDefault();
            toggle(!open, event.detail === 0);
          }}
          className="grid h-full w-11 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-lg text-muted-foreground transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:text-foreground disabled:cursor-not-allowed motion-reduce:duration-150"
        >
          <Icon d="M6.5 2.5v3m7-3v3M3 8.5h14M4.5 4h11A1.5 1.5 0 0 1 17 5.5v10a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 15.5v-10A1.5 1.5 0 0 1 4.5 4Z" />
        </button>
      </div>
      <div
        ref={popup}
        id={popupId}
        popover="auto"
        role="dialog"
        aria-label={text.calendar}
        tabIndex={-1}
        onToggle={(event) => {
          // What it is now, because this event comes a little late.
          toggle(event.currentTarget.matches(":popover-open"));
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !open) return;
          // Only this closes, and not a dialog around it.
          event.preventDefault();
          event.stopPropagation();
          toggle(false, true);
        }}
        onBlur={(event) => {
          const next = event.relatedTarget;
          if (!next || event.currentTarget.contains(next)) return;
          if (!box.current?.querySelector("button")?.contains(next)) {
            toggle(false);
          }
        }}
        className="pointer-events-none fixed inset-auto z-50 m-0 max-h-[calc(100dvh-1rem)] w-[21rem] max-w-[calc(100%-1rem)] overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-3 text-start text-base font-normal text-popover-foreground opacity-0 shadow-base outline-none transition-[opacity,scale,translate,display,overlay] transition-discrete duration-100 ease-(--ease) backdrop:bg-transparent backdrop:opacity-0 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-200 motion-reduce:backdrop:duration-150 data-instant:transition-none open:pointer-events-auto open:translate-none open:scale-none open:opacity-100 open:duration-150 open:backdrop:opacity-100 max-sm:inset-x-0 max-sm:bottom-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none max-sm:rounded-t-2xl max-sm:border-x-0 max-sm:border-b-0 max-sm:p-4 max-sm:pb-[max(1rem,env(safe-area-inset-bottom))] max-sm:ease-[cubic-bezier(0.32,0.72,0,1)] max-sm:duration-200 max-sm:open:duration-300 max-sm:backdrop:bg-[oklch(0.15_0_0/0.6)] motion-safe:max-sm:translate-y-full motion-safe:max-sm:opacity-100 motion-safe:sm:scale-95 motion-reduce:transition-[opacity,display,overlay] motion-reduce:duration-150! starting:open:opacity-0 starting:open:backdrop:opacity-0 motion-safe:max-sm:starting:open:translate-y-full motion-safe:max-sm:starting:open:opacity-100 motion-safe:sm:starting:open:scale-95"
      >
        {wasOpen && cursor && (
          <Calendar
            days={days}
            range={range}
            min={min}
            max={max}
            today={today}
            locale={locale}
            weekStart={givenWeekStart ?? getWeekStart(locale)}
            isClosed={isClosed}
            lastStart={lastStart}
            getNightProblem={getNightProblem}
            nightRules={
              range
                ? [
                    minNights > 0 && text.tooShort(minNights),
                    maxNights < Infinity && text.tooLong(maxNights),
                  ]
                    .filter(Boolean)
                    .join(" ")
                : ""
            }
            cursor={cursor}
            onCursor={setCursor}
            canClear={!required}
            text={text}
            onPick={(next, isDone, key) => {
              pick(next);
              if (isDone) toggle(false, key);
            }}
            onClose={(key) => toggle(false, key)}
          />
        )}
      </div>
      <div
        id={messageId}
        aria-live="polite"
        // Its line is kept free or lies over the page, so nothing below moves.
        className={cn("text-sm text-pretty wrap-anywhere", line)}
      >
        {message ? (
          <p
            className={cn(
              "text-destructive transition-[opacity,translate] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:-translate-y-1 starting:opacity-0",
              said,
            )}
          >
            {message}
          </p>
        ) : written && ready ? (
          <p className={cn("noscript:hidden", said, calm)}>{written}</p>
        ) : (
          hint && (
            <p className={cn("text-muted-foreground", said, calm)}>{hint}</p>
          )
        )}
      </div>
    </Group>
  );
}

function Calendar({
  days: [from, until],
  range,
  min,
  max,
  today,
  locale,
  weekStart,
  isClosed,
  lastStart,
  getNightProblem,
  nightRules,
  cursor,
  onCursor,
  canClear,
  text,
  onPick,
  onClose,
}: {
  days: Pair;
  range: boolean;
  min?: string;
  max?: string;
  today: string;
  locale: string;
  weekStart: number;
  isClosed?: (day: string) => boolean;
  /** The last day a range can start on. */
  lastStart?: string;
  /** Why a range can't end on a day, or "". */
  getNightProblem: (from: string, until: string) => string;
  /** How few and how many nights there can be, in words. */
  nightRules: string;
  cursor: string;
  onCursor: (day: string) => void;
  canClear: boolean;
  text: DatePickerTexts;
  onPick: (days: Pair, isDone: boolean, byKey: boolean) => void;
  onClose: (byKey: boolean) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  /** The day the mouse is on, while the last one is to be picked. */
  const [pointed, setPointed] = useState("");
  /** A range starts over with the first press, also when there was one. */
  const isHalf = range && !!from && !until;

  const month = cursor.slice(0, 7);
  const start = `${month}-01`;
  const length = Number(addDays(addMonths(start, 1), -1).slice(8));
  const columnOf = (day: string) => (getWeekday(day) - weekStart + 7) % 7;
  const lead = columnOf(start);
  const end = until || (isHalf && pointed > from ? pointed : "");
  const format = (day: string, options: Intl.DateTimeFormatOptions) =>
    getFormat(locale, options).format(toDate(day));
  /** Why these can't be the nights, for a day that would otherwise do. */
  const getReason = (day: string) => {
    if (!range || (min && day < min) || (max && day > max)) return "";
    if (isHalf && day >= from) return getNightProblem(from, day);
    return lastStart && day > lastStart ? getNightProblem(day, max ?? day) : "";
  };
  const isOff = (day: string) =>
    (!!min && day < min) ||
    (!!max && day > max) ||
    !!isClosed?.(day) ||
    !!getReason(day);

  const [year, monthNumber] = month.split("-").map(Number);
  // The year that is shown is always there, also outside the usual ones.
  const firstYear = Math.min(
    Number((min ?? addMonths(today, -1200)).slice(0, 4)),
    Number((from || today).slice(0, 4)),
    year,
  );
  const lastYear = Math.max(
    Number((max ?? addMonths(today, 240)).slice(0, 4)),
    year,
  );
  const canGo = (count: number) => {
    const next = addMonths(start, count);
    return !(
      (min && next.slice(0, 7) < min.slice(0, 7)) ||
      (max && next.slice(0, 7) > max.slice(0, 7))
    );
  };

  function goTo(day: string, focus = false) {
    const next = clamp(day, min, max);
    if (!focus) return onCursor(next);
    // At once, because the next key may already be on its way.
    flushSync(() => onCursor(next));
    if (root.current) focusDay(root.current);
  }

  function pick(day: string, byKey: boolean) {
    if (isOff(day)) return;
    onCursor(day);
    setPointed("");
    if (!range) return onPick([day, ""], true, byKey);
    if (isHalf && day >= from) return onPick([from, day], true, byKey);
    onPick([day, ""], false, byKey);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTableElement>) {
    const day = (event.target as HTMLElement).dataset.day;
    if (!day || event.altKey || event.ctrlKey || event.metaKey) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const step = rtl ? -1 : 1;
    const months = event.shiftKey ? 12 : 1;
    const next = {
      ArrowLeft: addDays(day, -step),
      ArrowRight: addDays(day, step),
      ArrowUp: addDays(day, -7),
      ArrowDown: addDays(day, 7),
      Home: addDays(day, -columnOf(day)),
      End: addDays(day, 6 - columnOf(day)),
      PageUp: addMonths(day, -months),
      PageDown: addMonths(day, months),
    }[event.key];
    if (!next) return;
    event.preventDefault();
    goTo(next, true);
  }

  const select =
    "h-11 max-w-full min-w-0 cursor-pointer field-sizing-content appearance-none rounded-lg bg-transparent py-0 pe-7 ps-2 text-base font-semibold transition-colors duration-(--duration) ease-(--ease) hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:duration-150 sm:pointer-fine:h-9 [&>option]:bg-popover [&>option]:text-popover-foreground";
  const plain =
    "h-11 cursor-pointer touch-manipulation rounded-lg px-3 text-sm font-semibold whitespace-nowrap transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-accent motion-reduce:duration-150 sm:pointer-fine:h-9";
  const monthName = (
    <Choice>
      <select
        aria-label={text.month}
        value={monthNumber}
        onChange={(event) =>
          goTo(addMonths(cursor, Number(event.target.value) - monthNumber))
        }
        className={select}
      >
        {Array.from({ length: 12 }, (_, index) => (
          <option key={index} value={index + 1}>
            {format(`2027-${pad(index + 1)}-01`, { month: "long" })}
          </option>
        ))}
      </select>
    </Choice>
  );
  const yearName = (
    <Choice>
      <select
        aria-label={text.year}
        value={year}
        onChange={(event) =>
          goTo(addMonths(cursor, (Number(event.target.value) - year) * 12))
        }
        className={cn(select, "tabular-nums")}
      >
        {Array.from({ length: lastYear - firstYear + 1 }, (_, index) => (
          <option key={index} value={firstYear + index}>
            {firstYear + index}
          </option>
        ))}
      </select>
    </Choice>
  );

  return (
    <div ref={root}>
      <div className="flex items-center justify-between gap-1">
        <div className="-ms-1 flex min-w-0">
          {getOrder(locale)[0] === "year" ? (
            <>
              {yearName}
              {monthName}
            </>
          ) : (
            <>
              {monthName}
              {yearName}
            </>
          )}
        </div>
        <div className="flex shrink-0">
          {([-1, 1] as const).map((step) => (
            <button
              key={step}
              type="button"
              aria-label={step < 0 ? text.previous : text.next}
              // Stays focusable, or the last press would lose the focus.
              aria-disabled={!canGo(step) || undefined}
              onClick={() => canGo(step) && goTo(addMonths(cursor, step))}
              className="grid size-11 cursor-pointer touch-manipulation place-items-center rounded-lg transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] not-aria-disabled:hover:bg-accent not-aria-disabled:hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring not-aria-disabled:active:bg-accent aria-disabled:cursor-not-allowed aria-disabled:opacity-40 motion-reduce:duration-150 sm:pointer-fine:size-9"
            >
              <Icon
                d={step < 0 ? "m12 4-6 6 6 6" : "m8 4 6 6-6 6"}
                className="rtl:-scale-x-100"
              />
            </button>
          ))}
        </div>
      </div>
      {range && (
        <div role="status" className="px-1 text-sm text-muted-foreground">
          <p>
            {isHalf
              ? text.pickEnd(formatDay(from, locale, "medium"))
              : text.pickStart}
          </p>
          {nightRules && <p>{nightRules}</p>}
        </div>
      )}
      {/* Room for six weeks, so nothing moves with the month. */}
      <div className="h-[19.75rem] sm:pointer-fine:h-[17.25rem]">
        <table
          role="grid"
          aria-label={format(start, { month: "long", year: "numeric" })}
          onKeyDown={onKeyDown}
          onPointerLeave={() => setPointed("")}
          className="mt-1 w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-0.5"
        >
          <thead>
            <tr>
              {Array.from({ length: 7 }, (_, index) => {
                // 3 January 2027 was a Sunday.
                const day = addDays("2027-01-03", weekStart + index);
                return (
                  <th
                    key={index}
                    scope="col"
                    aria-label={format(day, { weekday: "long" })}
                    className="h-8 text-xs font-medium text-muted-foreground"
                  >
                    {format(day, { weekday: "short" })}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {Array.from(
              { length: Math.ceil((lead + length) / 7) },
              (_, week) => (
                <tr key={week}>
                  {Array.from({ length: 7 }, (_, column) => {
                    const number = week * 7 + column - lead + 1;
                    if (number < 1 || number > length) {
                      return <td key={column} />;
                    }
                    const day = `${month}-${pad(number)}`;
                    const isEnd = day === from || day === until;
                    const between = !!from && !!end && day > from && day < end;
                    const off = isOff(day);
                    return (
                      <td
                        key={column}
                        aria-selected={isEnd || between}
                        className={cn(
                          "p-0",
                          !!from &&
                            !!end &&
                            from !== end &&
                            (between || day === from || day === end) &&
                            "bg-secondary text-secondary-foreground",
                          day === from && "rounded-s-lg",
                          day === end && "rounded-e-lg",
                          between && column === 0 && "rounded-s-lg",
                          between && column === 6 && "rounded-e-lg",
                        )}
                      >
                        <button
                          type="button"
                          data-day={day}
                          tabIndex={day === cursor ? 0 : -1}
                          aria-label={[
                            formatDay(day, locale, "long"),
                            range && day === from && text.start,
                            range && day === until && text.end,
                            isClosed?.(day) && text.closed,
                            getReason(day).replace(/\.$/, ""),
                          ]
                            .filter(Boolean)
                            .join(", ")}
                          aria-disabled={off || undefined}
                          aria-current={day === today ? "date" : undefined}
                          onClick={(event) => pick(day, event.detail === 0)}
                          onFocus={() => day !== cursor && onCursor(day)}
                          onPointerEnter={(event) =>
                            setPointed(
                              isHalf && !off && event.pointerType === "mouse"
                                ? day
                                : "",
                            )
                          }
                          className={cn(
                            "relative flex h-11 w-full cursor-pointer touch-manipulation items-center justify-center rounded-lg text-base tabular-nums transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:duration-150 sm:pointer-fine:h-9 sm:pointer-fine:text-sm",
                            isEnd
                              ? "bg-primary font-semibold text-primary-foreground focus-visible:outline-offset-2 forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]"
                              : off
                                ? "cursor-not-allowed text-muted-foreground line-through opacity-60"
                                : "hover:bg-accent hover:text-accent-foreground active:bg-accent",
                            // A line under today, which is there in any colour.
                            day === today &&
                              "font-semibold after:absolute after:bottom-1 after:h-0.5 after:w-4 after:rounded-full after:bg-current",
                          )}
                        >
                          {number}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-1 flex justify-between gap-2">
        <button
          type="button"
          onClick={() => goTo(today, true)}
          className={cn(plain, "-ms-1")}
        >
          {text.today}
        </button>
        <div className="-me-1 flex gap-1">
          {/* The nights can rule out every other day but the first one. */}
          {(canClear || (isHalf && nightRules)) && (from || until) && (
            <button
              type="button"
              onClick={(event) => onPick(["", ""], true, event.detail === 0)}
              className={plain}
            >
              {text.clear}
            </button>
          )}
          <button
            type="button"
            onClick={(event) => onClose(event.detail === 0)}
            className={cn(plain, "sm:hidden")}
          >
            {text.close}
          </button>
        </div>
      </div>
    </div>
  );
}

/** A native select with an arrow, so it looks like one. */
function Choice({ children }: { children: ReactNode }) {
  return (
    <span className="relative min-w-0">
      {children}
      <Icon
        d="m6 8 4 4 4-4"
        className="pointer-events-none absolute inset-y-0 end-1.5 my-auto size-4 text-muted-foreground"
      />
    </span>
  );
}

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-5", className)}
    >
      <path d={d} />
    </svg>
  );
}

/* Days are plain text such as "2027-06-18" and are counted in UTC, which has no
   clock changes. A Date with the visitor's own time zone never appears. */

const dayLength = 86_400_000;
const pad = (number: number) => String(number).padStart(2, "0");
const toDate = (day: string) => new Date(`${day}T00:00Z`);
const getWeekday = (day: string) => toDate(day).getUTCDay();

/** The visitor's own today. */
function getToday() {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function addDays(day: string, count: number) {
  return new Date(toDate(day).getTime() + count * dayLength)
    .toISOString()
    .slice(0, 10);
}

const countNights = (from: string, until: string) =>
  Math.round((toDate(until).getTime() - toDate(from).getTime()) / dayLength);

/** The same day of another month, or its last one where that is shorter. */
export function addMonths(day: string, count: number) {
  const [year, month, date] = day.split("-").map(Number);
  const last = new Date(Date.UTC(year, month + count, 0));
  const first = last.toISOString().slice(0, 8);
  return first + pad(Math.min(date, last.getUTCDate()));
}

function clamp(day: string, min?: string, max?: string) {
  if (max && day > max) return max;
  return min && day < min ? min : day;
}

const formats = new Map<string, Intl.DateTimeFormat>();
function getFormat(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = locale + JSON.stringify(options);
  let format = formats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(locale, {
      timeZone: "UTC",
      calendar: "gregory",
      numberingSystem: "latn",
      ...options,
    });
    formats.set(key, format);
  }
  return format;
}

const styles = {
  short: { day: "2-digit", month: "2-digit", year: "numeric" },
  medium: { weekday: "short", day: "numeric", month: "long", year: "numeric" },
  long: { weekday: "long", day: "numeric", month: "long", year: "numeric" },
} as const;

/** The day in words: "18/06/2027", "Fri 18 June 2027" or "Friday 18 June 2027". */
export function formatDay(
  day: string,
  locale: string,
  style: keyof typeof styles = "medium",
) {
  if (style === "short" && looksStandard(locale)) return day;
  return (
    getFormat(locale, styles[style])
      .format(toDate(day))
      // Marks for the direction, which nobody can type or see.
      .replace(/[\u200e\u200f]/g, "")
      // "Fri 18 June 2027" reads better than "Fri, 18 June 2027".
      .replace(/^(\p{L}+\.?),/u, "$1")
  );
}

/** Digits of any script, such as ١٨ or १८, as 18. They stand in order of value. */
const toLatinDigits = (text: string) =>
  text.replace(/\p{Nd}/gu, (digit) => {
    const code = digit.codePointAt(0) ?? 0;
    let value = 0;
    while (/\p{Nd}/u.test(String.fromCodePoint(code - value - 1))) value++;
    return String(value);
  });

type Part = "day" | "month" | "year";

/** In which order the language puts them. */
function getOrder(
  locale: string,
  options: Intl.DateTimeFormatOptions = styles.short,
) {
  return getFormat(locale, options)
    .formatToParts(toDate("2027-06-18"))
    .map(({ type }) => type)
    .filter((type): type is Part => /^(day|month|year)$/.test(type));
}

/** Kyrgyz writes 5 June as 2027-05-06, which is 6 May everywhere else. It gets
    the standard's order instead. */
const looksStandard = (locale: string) =>
  getOrder(locale).join() === "year,day,month";

/** The order and the marks, such as "DD/MM/YYYY". */
function getPattern(locale: string) {
  if (looksStandard(locale)) return "YYYY-MM-DD";
  const letters = { day: "DD", month: "MM", year: "YYYY" };
  return getFormat(locale, styles.short)
    .formatToParts(toDate("2027-06-18"))
    .map(({ type, value }) => letters[type as Part] ?? value)
    .join("")
    .replace(/[\u200e\u200f]/g, "");
}

/** Without capitals and accents. */
const simplify = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f’']/g, "");

interface Names {
  /** Months and days of the week, the longest first. A month has its number. */
  names: { name: string; month?: number; isOther: boolean }[];
  /** The words that belong to one month only. */
  months: Map<string, number>;
  /** The other words that a date may have. */
  others: RegExp;
}

const toWords = (text: string) => text.match(/[\p{L}\p{M}]+/gu) ?? [];

const allNames = new Map<string, Names>();
/** What the language calls things in a date, taken from dates it has written. */
function getNames(locale: string) {
  const known = allNames.get(locale);
  if (known) return known;

  const months = new Map<string, Set<number>>();
  const days = new Set<string>();
  const others = new Set(["st", "nd", "rd", "th", "of", "the"]);
  const add = (name: string, month: number) =>
    months.set(name, (months.get(name) ?? new Set()).add(month));

  const kinds = ["long", "short"] as const;
  const written: Intl.DateTimeFormatOptions[] = kinds.flatMap((month) => [
    { month },
    { month, day: "numeric" },
    ...kinds.map((weekday) => ({
      month,
      weekday,
      day: "numeric" as const,
      year: "numeric" as const,
    })),
  ]);
  // Every day of January, for endings such as 1st, and a week of each month.
  const samples = Array.from({ length: 31 + 11 * 7 }, (_, index) =>
    index < 31
      ? addDays("2027-01-01", index)
      : `2027-${pad(Math.floor((index - 31) / 7) + 2)}-${pad(((index - 31) % 7) + 9)}`,
  );
  for (const options of written) {
    for (const day of samples) {
      const parts = getFormat(locale, options).formatToParts(toDate(day));
      parts.forEach(({ type, value }, at) => {
        const name = simplify(value).trim();
        if (!/\p{L}/u.test(name)) return;
        if (type === "weekday") days.add(name);
        else if (type === "month") {
          const month = Number(day.slice(5, 7));
          add(name, month);
          // Hebrew writes "in June" as one word, and Basque "of June".
          const before = simplify(parts[at - 1]?.value ?? "");
          const after = simplify(parts[at + 1]?.value ?? "");
          const start = /[\p{L}\p{M}]+$/u.exec(before)?.[0] ?? "";
          const end = /^[\p{L}\p{M}]+/u.exec(after)?.[0] ?? "";
          if (start || end) add(start + name + end, month);
        } else for (const word of toWords(name)) others.add(word);
      });
    }
  }

  const words = new Map<string, Set<number>>();
  for (const [name, numbers] of months) {
    for (const word of toWords(name)) {
      const all = words.get(word) ?? new Set();
      numbers.forEach((number) => all.add(number));
      words.set(word, all);
    }
  }
  for (const day of days) toWords(day).forEach((word) => others.add(word));
  const only = new Map<string, number>();
  for (const [word, [first, second]] of words) {
    if (second) others.add(word);
    else only.set(word, first);
  }
  const names = [...new Set([...months.keys(), ...days])]
    .map((name) => {
      const [first, second] = months.get(name) ?? [];
      return {
        name,
        month: second ? undefined : first,
        isOther: days.has(name),
      };
    })
    .sort((a, b) => b.name.length - a.name.length);
  // Some languages write them without a space between, such as 日金曜日.
  const longFirst = [...others].sort((a, b) => b.length - a.length);
  const found = {
    names,
    months: only,
    others: new RegExp(`^(?:${longFirst.join("|")})+$`, "u"),
  };
  allNames.set(locale, found);
  return found;
}

/** Scripts that have no space between the words. */
const isDense = (letter: string) =>
  /[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Hangul}\p{sc=Thai}\p{sc=Lao}\p{sc=Khmer}\p{sc=Myanmar}]/u.test(
    letter,
  );

/** Whether a word or a number runs on from one letter to the next. */
function runsOn(one = "", other = "") {
  if (/\d/.test(one) && /\d/.test(other)) return true;
  const isLetter = (each: string) => /[\p{L}\p{M}]/u.test(each);
  if (!isLetter(one) || !isLetter(other)) return false;
  return !isDense(one) && !isDense(other);
}

/** Stand where a month was, and where a name was that may be one. */
const monthMark = "\ue000";
const maybeMark = "\ue001";

/** Takes the names out of a date, and says which month they mean. Undefined
    when there is a word that doesn't belong in a date. */
function readNames(text: string, locale: string) {
  if (toWords(text).length === 0) return { rest: text, months: [], maybe: [] };
  const { names, months, others } = getNames(locale);
  const found: number[] = [];
  /** Names of a day and of a month at once: "mar" in Spanish. */
  const maybe: number[] = [];
  let rest = text;
  for (const { name, month, isOther } of names) {
    let at = rest.indexOf(name);
    while (at !== -1) {
      const end = at + name.length;
      if (runsOn(rest[at - 1], name[0]) || runsOn(name.at(-1), rest[end])) {
        at = rest.indexOf(name, at + 1);
        continue;
      }
      if (month) (isOther ? maybe : found).push(month);
      const mark = !month ? ";" : isOther ? maybeMark : monthMark;
      rest = `${rest.slice(0, at)} ${mark} ${rest.slice(end)}`;
      at = rest.indexOf(name);
    }
  }
  let isDate = true;
  rest = rest.replace(/[\p{L}\p{M}]+/gu, (word) => {
    if (others.test(word)) return ";";
    // The start is enough when it can only be one: "janu".
    const all = [...months].filter(([name]) => name.startsWith(word));
    const month =
      months.get(word) ??
      (word.length > 2 && new Set(all.map(([, number]) => number)).size === 1
        ? all[0][1]
        : undefined);
    if (month) found.push(month);
    else isDate = false;
    return monthMark;
  });
  if (!isDate) return;
  return { rest, months: found, maybe };
}

/** The day, if there is one with these numbers. */
function makeDay(year: number, month: number, day: number) {
  if (year < 1000 || year > 9999 || month < 1 || month > 12) return;
  const text = `${year}-${pad(month)}-${pad(day)}`;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toISOString().slice(0, 10) === text ? text : undefined;
}

/** In which orders numbers alone can be meant. One, unless the language's own
    habits differ, as in Canada. */
function getOrders(locale: string, numbers: string[]): Part[][] {
  const own = getOrder(locale);
  const hasYear = numbers.length !== 2;
  if (hasYear && numbers[0].length === 4) {
    return [["year", "month", "day"]];
  }
  if (own[0] !== "year") {
    return [hasYear ? own : own.filter((part) => part !== "year")];
  }
  const isYearFirst = getOrder(locale, styles.long).join() === "year,month,day";
  const dayFirst: Part[] = ["day", "month"];
  const monthFirst: Part[] = ["month", "day"];
  const isDayFirst =
    getOrder(locale, { day: "numeric", month: "numeric" })[0] === "day";
  const both = isDayFirst ? [dayFirst] : [dayFirst, monthFirst];
  if (!hasYear) return isYearFirst && !isDayFirst ? [monthFirst] : both;
  const yearLast = both.map((order): Part[] => [...order, "year"]);
  if (numbers[2].length === 4) return yearLast;
  const yearFirst: Part[] = ["year", "month", "day"];
  return isYearFirst ? [yearFirst] : [yearFirst, ...yearLast];
}

/** What somebody typed as "2027-06-18". Undefined when it isn't a day, and ""
    when it could be more than one. */
export function parseDay(
  typed: string,
  locale: string,
  { today, min, max }: { today: string; min?: string; max?: string },
): string | undefined {
  const named = readNames(
    simplify(toLatinDigits(typed.normalize("NFKC"))),
    locale,
  );
  if (!named || named.months.length > 1) return;
  const numbers: string[] = named.rest.match(/\d+/g) ?? [];
  if (numbers.some((each) => each.length === 3 && numbers.length > 1)) return;
  /** What stands between the numbers. */
  const gaps = named.rest.split(/\d+/).slice(1, -1);
  const isShort = numbers.every((each) => each.length < 3);

  const make = (year: string | undefined, month: number, day: number) => {
    if (year) return makeDay(getYear(year, today), month, day);
    // The next one there is. Where only past days are allowed, the last one.
    const thisYear = Number(today.slice(0, 4));
    const years = Array.from({ length: 9 }, (_, index) => thisYear + index);
    const inYear = (each: number) => makeDay(each, month, day);
    const coming = years.map(inYear).find((each) => each && each >= today);
    if (coming && (!max || coming <= max)) return coming;
    const past = years
      .map((each) => inYear(2 * thisYear - each))
      .find((each) => each && each <= (max ?? today));
    return past && (!min || past >= min) ? past : coming;
  };
  /** The one day among these, or "" when there are more. */
  const getOnly = (days: (string | undefined)[]) => {
    const found = new Set(days.filter((day) => day !== undefined));
    return found.size > 1 ? "" : [...found].at(0);
  };

  // "mar" is Tuesday in "mar 06/07", and March in "mar 6" and "6 mar 2027".
  const isWeekday =
    numbers.length === 2 && isShort && /^\s*[/.]\s*$/.test(gaps[0]);
  const month =
    named.months[0] ??
    (numbers.length < 3 && !isWeekday ? named.maybe.at(-1) : undefined);

  if (month) {
    if (numbers.length === 1) {
      return numbers[0].length < 3
        ? make(undefined, month, Number(numbers[0]))
        : undefined;
    }
    if (numbers.length !== 2) return;
    const [one, two] = numbers;
    if (one.length === 4) return make(one, month, Number(two));
    if (two.length === 4) return make(two, month, Number(one));
    if (!isShort) return;
    const mark = named.months[0] ? monthMark : maybeMark;
    const [before, after] = gaps[0].split(mark);
    // "18-20 June" are two days, and so may "18 June - 20" be.
    const isSpan =
      after === undefined
        ? joins.test(before) || (Number(one) <= 31 && Number(two) <= 31)
        : joins.test(after) && !joins.test(before);
    if (isSpan) return "";
    const isYearFirst =
      getOrder(locale, styles.long).join() === "year,month,day";
    const dayFirst = make(two, month, Number(one));
    if (!isYearFirst) return dayFirst;
    const yearFirst = make(one, month, Number(two));
    return getOrder(locale)[0] === "year"
      ? yearFirst
      : getOnly([dayFirst, yearFirst]);
  }

  const readAs = (order: Part[], parts: string[]) => {
    const get = (part: Part) => parts[order.indexOf(part)];
    return make(get("year"), Number(get("month")), Number(get("day")));
  };
  /** 18 can't be a month, so it was the other way round. */
  const turn = (order: Part[]) =>
    order.map((part) =>
      part === "day" ? "month" : part === "month" ? "day" : part,
    );

  if (numbers.length === 1) {
    // All in one, as a phone's number keys give it.
    const [all] = numbers;
    if (![4, 6, 8].includes(all.length)) return;
    const cut = (order: Part[]) => {
      let at = 0;
      return order.map((part) => {
        const length = part === "year" ? all.length - 4 : 2;
        at += length;
        return all.slice(at - length, at);
      });
    };
    const sample = all.length === 4 ? ["1", "1"] : ["1", "1", "1"];
    const orders = getOrders(locale, sample);
    if (all.length === 8) {
      orders.push(["year", "month", "day"]);
      if (getOrder(locale)[0] === "year") {
        orders.push(...getOrders(locale, ["1", "1", "2027"]));
      }
    }
    const read = (order: Part[]) => {
      const day = readAs(order, cut(order));
      // 20101105 is a day in 2010, not in 1105.
      return day && day >= "1800" ? day : undefined;
    };
    return (
      getOnly(orders.map(read)) ??
      getOnly(orders.filter(isTurnable).map((order) => read(turn(order))))
    );
  }

  if (numbers.length < 2 || numbers.length > 3) return;
  if (numbers.some((each) => each.length > 4)) return;
  // "5-10/06" are the days from the 5th to the 10th.
  if (isShort && new Set(gaps.map((gap) => dash.test(gap))).size > 1) return "";
  const orders = getOrders(locale, numbers);
  return (
    getOnly(orders.map((order) => readAs(order, numbers))) ??
    getOnly(
      orders
        .filter((order) => isTurnable(order) || looksStandard(locale))
        .map((order) => readAs(turn(order), numbers)),
    )
  );
}

/** Marks that can stand for "to" or "and". */
const dash = /[\p{Pd}\u2212~&+]/u;
const joins = /[\p{Pd}\u2212~&+/]/u;

/** After the year the month always comes first. */
const isTurnable = (order: Part[]) => order[0] !== "year";

/** Two figures are a year near today: up to twenty years ahead, or before. */
function getYear(typed: string, today: string) {
  if (typed.length === 4) return Number(typed);
  if (typed.length !== 2) return 0;
  const now = Number(today.slice(0, 4));
  const year = Math.floor(now / 100) * 100 + Number(typed);
  return year > now + 20 ? year - 100 : year;
}

/** 0 for Sunday, 1 for Monday, 6 for Saturday. */
export function getWeekStart(locale: string): number {
  const place = new Intl.Locale(locale) as Intl.Locale & {
    getWeekInfo?: () => { firstDay: number };
    weekInfo?: { firstDay: number };
  };
  const info = place.getWeekInfo?.() ?? place.weekInfo;
  if (info) return info.firstDay % 7;
  // Firefox doesn't say. These are the large countries that start on Sunday.
  const region = place.maximize().region ?? "";
  return /^(US|CA|MX|BR|JP|KR|TW|HK|IN|IL|PH|TH|ZA|CO|PE|SA)$/.test(region)
    ? 0
    : 1;
}

/** On a phone it comes from the bottom, near the thumb. */
function isSheet() {
  return matchMedia("(max-width: 639px)").matches;
}

function focusDay(root: HTMLElement) {
  root
    .querySelector<HTMLElement>("[data-day][tabindex='0']")
    ?.focus({ preventScroll: true });
}

/** Under the field, or over it where there is more room, and on the screen. */
function place(popup: HTMLElement, anchor: Element) {
  if (isSheet()) {
    for (const name of ["left", "top", "transform-origin"]) {
      popup.style.removeProperty(name);
    }
    return;
  }
  const box = anchor.getBoundingClientRect();
  const { clientHeight, clientWidth, offsetWidth } = document.documentElement;
  // Less than clientWidth when the page keeps room for a scrollbar.
  const screenWidth = Math.min(clientWidth, offsetWidth);
  const { offsetHeight: height, offsetWidth: width } = popup;
  const below = clientHeight - box.bottom - 14;
  const isAbove = below < height && box.top - 14 > below;
  const rtl = getComputedStyle(anchor).direction === "rtl";
  const left = rtl ? box.right - width : box.left;
  const top = isAbove ? box.top - 6 - height : box.bottom + 6;
  popup.style.left = `${Math.max(8, Math.min(left, screenWidth - width - 8))}px`;
  popup.style.top = `${Math.max(8, Math.min(top, clientHeight - height - 8))}px`;
  popup.style.transformOrigin = `${rtl ? "right" : "left"} ${isAbove ? "bottom" : "top"}`;
}

function shake(element: HTMLElement | null) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element?.animate(
    { translate: ["0", "-5px", "5px", "-3px", "2px", "0"] },
    { duration: 200, easing: "ease-out" },
  );
}

/** Plain, because cn drops an id that looks like a class it knows. */
function joinIds(...ids: unknown[]) {
  return ids.filter(Boolean).join(" ") || undefined;
}
