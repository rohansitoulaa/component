"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "h-9 text-sm pointer-coarse:text-base",
  md: "h-11 text-base",
  lg: "h-13 text-lg",
};

const words = {
  open: "Show the times",
  taken: "taken",
  unclear: (example: string) => `That isn’t a time. Try ${example}.`,
  outside: (from: string, to: string) => `Choose a time from ${from} to ${to}.`,
  isTaken: (time: string) => `${time} is taken.`,
  between: (before: string, after: string) =>
    `Choose ${before} or ${after} instead.`,
};

export type TimePickerTexts = typeof words;

export interface TimePickerProps extends Omit<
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
  /** What the time is for. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** The time on a 24-hour clock, such as "09:30", when the parent keeps it. Empty means none. */
  value?: string;
  /** The time it starts with. */
  defaultValue?: string;
  /** Called with the time, or with "" while there is none. */
  onValueChange?: (value: string) => void;
  /** The minutes from one time to the next. */
  step?: number;
  /** The first time, such as opening. */
  min?: string;
  /** The last time. Earlier than `min`, it is after midnight. */
  max?: string;
  /** Times that are gone already. */
  isTaken?: (time: string) => boolean;
  /** The language, such as "en-GB". The visitor's own, if left out. */
  locale?: string;
  /** AM and PM, or 24 hours. It follows the language, if left out. */
  hour12?: boolean;
  /** Help shown under the field. An error takes its place. */
  hint?: ReactNode;
  /** What's wrong. A new one shakes the field once. */
  error?: string;
  /** Shows a star after the label when `required` is set. Turn it off where `required` comes and goes. */
  requiredMark?: boolean;
  /** How tall the field is. */
  size?: "sm" | "md" | "lg";
  /** Any of the words, to change or translate them. */
  texts?: Partial<TimePickerTexts>;
  /** Styles the outer element. The rest of the props go to the text field. */
  className?: string;
}

const subscribeToNothing = () => () => {};
const subscribeToLanguage = (change: () => void) => {
  addEventListener("languagechange", change);
  return () => removeEventListener("languagechange", change);
};

export function TimePicker({
  label,
  value,
  defaultValue = "",
  onValueChange,
  step = 30,
  min,
  max,
  isTaken,
  locale: givenLocale,
  hour12: givenHour12,
  hint,
  error,
  requiredMark = true,
  size = "md",
  texts,
  className,
  id,
  ref,
  name,
  form,
  disabled,
  required,
  placeholder,
  onBlur,
  onClick,
  onKeyDown,
  "aria-describedby": describedBy,
  "aria-label": ariaLabel,
  ...props
}: TimePickerProps) {
  const ownId = useId();
  const inputId = id ?? ownId;
  const labelId = `${ownId}-label`;
  const messageId = `${ownId}-message`;
  const listId = `${ownId}-list`;
  const text = { ...words, ...texts };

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
  const hour12 = givenHour12 ?? usesHour12(locale);

  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement, []);

  const [own, setOwn] = useState(defaultValue);
  const time = value ?? own;
  const [initial] = useState(time);
  /** What was typed, while the field doesn't write it its own way yet. */
  const [draft, setDraft] = useState<string>();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  /** Whether to say what is wrong. Not while somebody is still typing. */
  const [checked, setChecked] = useState(false);

  const times = useMemo(() => getTimes(min, max, step), [min, max, step]);
  const write = (each: string) => formatTime(each, locale, hour12);
  const example = (min && times[0]) || "09:30";

  /** The time these words mean, and what is wrong with it. */
  function read(typed: string) {
    if (!typed.trim()) return { found: "", problem: "" };
    const found = parseTime(typed, { hour12, min, max, locale });
    if (!found) {
      return { found: "", problem: text.unclear(write(example)) };
    }
    if (times.includes(found)) {
      if (!isTaken?.(found)) return { found, problem: "" };
      return { found: "", problem: text.isTaken(write(found)) };
    }
    const from = min ?? "00:00";
    const place = getDistance(from, found);
    const before = times.findLast((each) => getDistance(from, each) < place);
    const after = times.find((each) => getDistance(from, each) > place);
    const problem =
      before && after
        ? text.between(write(before), write(after))
        : text.outside(write(times[0] ?? from), write(times.at(-1) ?? from));
    return { found: "", problem };
  }

  const understood = draft === undefined ? undefined : read(draft);
  // What is seen is always what is sent. When the parent has another time by
  // now, or none, that counts.
  const isMine = understood?.found === time;
  const written = isMine ? (draft ?? "") : time && write(time);
  const problem = read(written).problem;
  const message = error || (checked && !open ? problem : "");

  function change(next: string) {
    if (next === time) return;
    setOwn(next);
    onValueChange?.(next);
  }

  function type(typed: string) {
    const { found } = read(typed);
    setDraft(typed);
    setChecked(false);
    setActive(times.indexOf(found));
    setOpen(true);
    change(found);
  }

  function choose(at: number) {
    if (isTaken?.(times[at])) return;
    setDraft(undefined);
    setChecked(false);
    hide();
    change(times[at]);
  }

  function show(at = times.indexOf(time)) {
    if (open || disabled) return;
    setActive(at);
    setOpen(true);
  }

  function hide() {
    setOpen(false);
    setActive(-1);
  }

  /** Writes a time that was typed the way the others are written. */
  function settle() {
    setChecked(true);
    if (time) setDraft(undefined);
  }

  function move(count: number) {
    let next = active;
    for (let left = Math.abs(count); left > 0;) {
      const at = next + Math.sign(count);
      if (at < 0 || at >= times.length) break;
      next = at;
      if (!isTaken?.(times[at])) left--;
    }
    if (next >= 0 && !isTaken?.(times[next])) setActive(next);
  }

  // The browser holds the form back, and says why.
  useEffect(() => {
    input.current?.setCustomValidity(problem);
  }, [problem]);

  // What was typed before the scripts came is in the field, but not here.
  const early = useRef<string>(null);
  const keepEarly = useEffectEvent(() => {
    const typed = input.current?.value ?? "";
    if (typed !== written) early.current = typed;
  });
  useLayoutEffect(() => keepEarly(), []);
  const adopt = useEffectEvent(() => {
    if (early.current === null) return;
    setDraft(early.current);
    change(read(early.current).found);
    early.current = null;
  });
  // Only now, because the visitor's own clock is known now.
  useLayoutEffect(() => {
    if (ready) adopt();
  }, [ready]);

  const reset = useEffectEvent(() => {
    setDraft(undefined);
    setChecked(false);
    hide();
    change(initial);
  });
  useEffect(() => {
    const owner = input.current?.form;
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

  const leave = useEffectEvent(() => hide());
  useLayoutEffect(() => {
    const element = popup.current;
    const anchor = box.current;
    if (!element || !anchor || !open) return;
    element.showPopover();
    const follow = (event?: Event) => {
      if (!element.contains(event?.target as Node | null)) {
        place(element, anchor);
      }
    };
    follow();
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) leave();
    });
    seen.observe(anchor);
    // A finger can open the list without the keyboard, and then nothing blurs.
    const onPress = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!element.contains(target) && !anchor.contains(target)) leave();
    };
    addEventListener("pointerdown", onPress, true);
    addEventListener("scroll", follow, { capture: true, passive: true });
    addEventListener("resize", follow);
    visualViewport?.addEventListener("resize", follow);
    return () => {
      seen.disconnect();
      removeEventListener("pointerdown", onPress, true);
      removeEventListener("scroll", follow, { capture: true });
      removeEventListener("resize", follow);
      visualViewport?.removeEventListener("resize", follow);
      element.hidePopover();
    };
  }, [open]);

  /** The mouse makes the highlight glide. Keys move it at once. */
  const byMouse = useRef(false);
  const wasOpen = useRef(false);
  useLayoutEffect(() => {
    const row = list.current?.querySelector<HTMLElement>(
      `[data-index="${active}"]`,
    );
    const mark = glow.current;
    if (!mark) return;
    const isNew = !wasOpen.current;
    wasOpen.current = open;
    if (!open || !row) {
      mark.style.opacity = "0";
      // Few people look for a time in the night.
      if (open && isNew && !min) {
        list.current
          ?.querySelector(`[data-index="${times.indexOf("08:00")}"]`)
          ?.scrollIntoView({ block: "start" });
      }
      return;
    }
    const wasHidden = mark.style.opacity !== "1";
    mark.style.transition = byMouse.current && !wasHidden ? "" : "none";
    mark.style.opacity = "1";
    mark.style.translate = `0 ${row.offsetTop}px`;
    mark.style.height = `${row.offsetHeight}px`;
    if (!byMouse.current) {
      row.scrollIntoView({ block: isNew ? "center" : "nearest" });
    }
    byMouse.current = false;
  }, [active, open, min, times]);

  return (
    <div className={cn("w-full min-w-0 text-start", className)}>
      {label && (
        <label
          id={labelId}
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium wrap-anywhere"
        >
          {label}
          {required && requiredMark && <span aria-hidden> *</span>}
        </label>
      )}
      {!ready && (
        // A plain field where scripts are off. Hidden, it holds the time that is
        // sent before the scripts have come.
        <input
          type="time"
          name={name}
          form={form}
          min={min}
          max={max}
          step={step * 60}
          defaultValue={time}
          disabled={disabled}
          required={required}
          aria-label={ariaLabel}
          aria-labelledby={label ? labelId : undefined}
          className="hidden h-11 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-base text-card-foreground focus:border-foreground focus:outline-hidden noscript:block"
        />
      )}
      {ready && name && (
        <input
          type="hidden"
          name={name}
          form={form}
          value={time}
          disabled={disabled}
        />
      )}
      <div
        ref={box}
        className={cn(
          "flex items-center rounded-lg border border-input bg-card ps-3 text-card-foreground transition-colors duration-(--duration) ease-(--ease) has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50 has-[input:focus]:border-foreground motion-reduce:duration-150 noscript:hidden",
          message && "not-has-[input:focus]:border-destructive",
          sizes[size],
        )}
      >
        <input
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          // Figures are enough for 24 hours: 930 is read too.
          inputMode={hour12 ? "text" : "numeric"}
          enterKeyHint="done"
          {...props}
          ref={input}
          id={inputId}
          form={form}
          type="text"
          value={written}
          disabled={disabled}
          // Without scripts this field is hidden, and would hold the form back.
          required={ready && required}
          placeholder={placeholder ?? write(example)}
          aria-label={ariaLabel}
          onChange={(event) => type(event.target.value)}
          onClick={(event) => {
            onClick?.(event);
            if (event.defaultPrevented || open) return;
            // A new time takes the place of the old one.
            event.currentTarget.select();
            show();
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented) return;
            const steps: Record<string, number> = {
              ArrowDown: 1,
              ArrowUp: -1,
              PageDown: 6,
              PageUp: -6,
            };
            if (event.key in steps) {
              event.preventDefault();
              if (event.altKey && event.key === "ArrowUp") return hide();
              if (open) return move(steps[event.key]);
              const at = times.indexOf(time);
              const first = times.findIndex((each) => !isTaken?.(each));
              show(at === -1 && !event.altKey ? first : at);
            } else if (event.key === "Enter") {
              if (!open || active === -1) {
                hide();
                return settle();
              }
              event.preventDefault();
              choose(active);
            } else if (event.key === "Escape" && open) {
              // Only the list closes, and not a dialog around it.
              event.preventDefault();
              event.stopPropagation();
              hide();
            }
          }}
          onBlur={(event) => {
            onBlur?.(event);
            // Another window is in front. This field still has the focus.
            if (document.activeElement === input.current) return;
            settle();
            hide();
          }}
          role="combobox"
          aria-autocomplete="none"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={
            open && active >= 0 ? `${ownId}-${active}` : undefined
          }
          aria-invalid={message ? true : props["aria-invalid"]}
          aria-describedby={joinIds(
            describedBy,
            (message || hint) && messageId,
          )}
          className="h-full min-w-0 flex-1 bg-transparent tabular-nums placeholder:text-muted-foreground focus:outline-hidden disabled:cursor-not-allowed"
        />
        <button
          type="button"
          // The arrow keys open it from the field.
          tabIndex={-1}
          aria-label={text.open}
          aria-expanded={open}
          aria-controls={listId}
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            // A finger gets the times without the keyboard in front of them.
            if (matchMedia("(pointer: fine)").matches) input.current?.focus();
            if (open) hide();
            else show();
          }}
          className="grid h-full w-11 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-lg text-muted-foreground transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:text-foreground disabled:cursor-not-allowed motion-reduce:duration-150"
        >
          <svg aria-hidden viewBox="0 0 20 20" className="size-5">
            <path
              d="M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM10 6v4l2.5 2"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
      <div
        ref={popup}
        popover="manual"
        // The focus stays in the field.
        onMouseDown={(event) => event.preventDefault()}
        className="pointer-events-none fixed inset-auto z-50 m-0 overflow-hidden rounded-lg border border-border bg-popover text-start font-normal text-popover-foreground opacity-0 shadow-base transition-[opacity,scale,display,overlay] transition-discrete duration-100 ease-(--ease) motion-safe:scale-95 motion-reduce:transition-[opacity,display,overlay] motion-reduce:duration-150 open:pointer-events-auto open:scale-none open:opacity-100 open:duration-150 starting:open:opacity-0 motion-safe:starting:open:scale-95"
      >
        <div
          ref={list}
          id={listId}
          role="listbox"
          aria-label={
            typeof label === "string" ? label : (ariaLabel ?? text.open)
          }
          onPointerMove={(event) => {
            // Rows that move under a mouse at rest are not a choice.
            if (!event.movementX && !event.movementY) return;
            if (event.pointerType !== "mouse") return;
            const at = getIndex(event.target);
            if (at === undefined || at === active || isTaken?.(times[at]))
              return;
            byMouse.current = true;
            setActive(at);
          }}
          onClick={(event) => {
            const at = getIndex(event.target);
            if (at !== undefined) choose(at);
          }}
          className={cn(
            "relative max-h-[inherit] overflow-y-auto overscroll-contain p-1 select-none",
            size === "sm" ? "text-sm pointer-coarse:text-base" : "text-base",
          )}
        >
          <span
            ref={glow}
            aria-hidden
            className="absolute inset-x-1 top-0 rounded-md bg-foreground/10 opacity-0 transition-[translate,height] duration-150 ease-(--ease) motion-reduce:transition-none forced-colors:bg-[Highlight]"
          />
          {open &&
            times.map((each, index) => {
              const taken = isTaken?.(each);
              return (
                <div
                  key={each}
                  id={`${ownId}-${index}`}
                  role="option"
                  data-index={index}
                  aria-selected={each === time}
                  aria-disabled={taken || undefined}
                  className={cn(
                    "relative flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 tabular-nums [-webkit-tap-highlight-color:transparent] pointer-coarse:min-h-11",
                    taken
                      ? "cursor-not-allowed text-muted-foreground"
                      : "pointer-coarse:active:bg-foreground/10",
                    index === active && "forced-colors:text-[HighlightText]",
                  )}
                >
                  <span className={cn(taken && "line-through")}>
                    {write(each)}
                  </span>
                  {taken && <span className="text-sm">{text.taken}</span>}
                  {each === time && (
                    <svg
                      aria-hidden
                      viewBox="0 0 16 16"
                      className="size-4 shrink-0"
                    >
                      <path
                        d="m3 8.5 3.5 3.5L13 5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
              );
            })}
        </div>
      </div>
      <div
        id={messageId}
        aria-live="polite"
        className="text-sm text-pretty wrap-anywhere"
      >
        {message ? (
          <p className="mt-1.5 text-destructive transition-[opacity,translate] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:-translate-y-1 starting:opacity-0">
            {message}
          </p>
        ) : (
          hint && <p className="mt-1.5 text-muted-foreground">{hint}</p>
        )}
      </div>
    </div>
  );
}

const dayMinutes = 24 * 60;
const toMinutes = (time: string) =>
  Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const pad = (number: number) => String(number).padStart(2, "0");
const toTime = (minutes: number) =>
  `${pad(Math.floor(minutes / 60) % 24)}:${pad(minutes % 60)}`;
/** How many minutes after the first the second one is, over midnight too. */
const getDistance = (from: string, to: string) =>
  (toMinutes(to) - toMinutes(from) + dayMinutes) % dayMinutes;

/** From the first time to the last. A last one before the first is the next day. */
export function getTimes(min = "00:00", max = "23:59", step = 30) {
  const start = toMinutes(min);
  const length = getDistance(min, max);
  const count = Math.floor(length / Math.max(1, step)) + 1;
  return Array.from({ length: count }, (_, index) =>
    toTime(start + index * Math.max(1, step)),
  );
}

function usesHour12(locale: string) {
  const { hourCycle } = new Intl.DateTimeFormat(locale, {
    hour: "numeric",
  }).resolvedOptions();
  return hourCycle === "h12" || hourCycle === "h11";
}

const formats = new Map<string, Intl.DateTimeFormat>();
function getFormat(locale: string, hour12: boolean) {
  const key = `${locale} ${hour12}`;
  let format = formats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(locale, {
      timeZone: "UTC",
      numberingSystem: "latn",
      hour: hour12 ? "numeric" : "2-digit",
      minute: "2-digit",
      hourCycle: hour12 ? "h12" : "h23",
    });
    formats.set(key, format);
  }
  return format;
}

const toDate = (time: string) => new Date(`2027-01-01T${time}Z`);

export function formatTime(time: string, locale: string, hour12: boolean) {
  // A few languages have no word for it, and 9:30 could be either.
  const canSay = !hour12 || getWords(locale).halves.length > 0;
  return getFormat(locale, hour12 && canSay).format(toDate(time));
}

const allWords = new Map<
  string,
  { halves: [name: string, half: string][]; others: string[] }
>();
/** What the language calls the halves of the day, and what else it writes
    beside a time. Some have another name for every few hours. */
function getWords(locale: string) {
  const known = allWords.get(locale);
  if (known) return known;
  const halves = new Map<string, Set<string>>();
  const others = new Set<string>();
  for (let hour = 0; hour < 24; hour++) {
    for (const hour12 of [true, false]) {
      const parts = getFormat(locale, hour12).formatToParts(
        toDate(`${pad(hour)}:00`),
      );
      for (const { type, value } of parts) {
        const name = simplify(value).trim();
        if (type === "dayPeriod" && name) {
          const half = hour < 12 ? "am" : "pm";
          halves.set(name, (halves.get(name) ?? new Set()).add(half));
        } else if (type === "literal" && /[^:.,]/.test(name)) others.add(name);
      }
    }
  }
  const longFirst = (a: string, b: string) => b.length - a.length;
  const clear = [...halves].every(([, all]) => all.size === 1);
  const words = {
    halves: clear
      ? [...halves.keys()]
          .sort(longFirst)
          .map((name): [string, string] => [name, [...halves.get(name)!][0]])
      : [],
    others: [...others].sort(longFirst),
  };
  allWords.set(locale, words);
  return words;
}

/** Without capitals and marks for the direction. Digits of any script, such as
    ٩ or ९, become 9: they stand in order of value. */
const simplify = (text: string) =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u200e\u200f]/g, "")
    .replace(/\p{Nd}/gu, (digit) => {
      const code = digit.codePointAt(0) ?? 0;
      let value = 0;
      while (/\p{Nd}/u.test(String.fromCodePoint(code - value - 1))) value++;
      return String(value);
    });

/** What somebody typed as "09:30", or undefined when it isn't a time. */
export function parseTime(
  typed: string,
  {
    hour12,
    min,
    max,
    locale = "en",
  }: { hour12: boolean; min?: string; max?: string; locale?: string },
): string | undefined {
  let text = simplify(typed).trim();
  let half: string | undefined;
  const { halves, others } = getWords(locale);
  for (const [name, is] of halves) {
    if (text.includes(name)) {
      half = is;
      text = text.replace(name, " ").trim();
      break;
    }
  }
  const short = half ? null : /^(.*?\d)\s*([ap])\.?\s?(?:m\.?)?$/.exec(text);
  if (short) {
    text = short[1].trim();
    half = short[2] === "a" ? "am" : "pm";
  }
  for (const other of others) text = text.replace(other, " ").trim();

  const parts =
    /^(\d{1,2})(?:\s*[:.h\s]\s*(\d{2}))?\s*(?:h|uhr)?$/.exec(text) ??
    /^(\d{1,2})(\d{2})$/.exec(text);
  if (!parts) return;
  const hour = Number(parts[1]);
  const minutes = Number(parts[2] ?? 0);
  if (hour > 23 || minutes > 59) return;
  const make = (hours: number) => `${pad(hours)}:${pad(minutes)}`;

  if (half) {
    if (hour > 12) return half === "pm" ? make(hour) : undefined;
    if (hour === 0) return half === "am" ? make(0) : undefined;
    return make((hour % 12) + (half === "pm" ? 12 : 0));
  }
  if (!hour12 || hour === 0 || hour > 12) return make(hour);

  // Nobody said which half of the day. The one that is open is meant.
  const both = [make(hour % 12), make((hour % 12) + 12)];
  const isOpen = (time: string) => {
    const from = min ?? "00:00";
    return getDistance(from, time) <= getDistance(from, max ?? "23:59");
  };
  const fitting = both.filter(isOpen);
  if (fitting.length === 1) return fitting[0];
  return hour >= 7 && hour < 12 ? both[0] : both[1];
}

function getIndex(target: EventTarget) {
  const row = (target as Element).closest<HTMLElement>("[data-index]");
  return row ? Number(row.dataset.index) : undefined;
}

/** Under the field, or over it where there is more room. */
function place(popup: HTMLElement, anchor: Element) {
  const box = anchor.getBoundingClientRect();
  const { clientHeight } = document.documentElement;
  // Less than the page when a phone shows its keyboard.
  const view = visualViewport;
  const top = view?.offsetTop ?? 0;
  const bottom = Math.min(clientHeight, top + (view?.height ?? clientHeight));
  const below = bottom - box.bottom - 14;
  const above = box.top - top - 14;
  const isAbove = below < 200 && above > below;
  popup.style.left = `${box.left}px`;
  popup.style.width = `${box.width}px`;
  popup.style.maxHeight = `${Math.max(96, Math.min(320, isAbove ? above : below))}px`;
  popup.style.top = isAbove ? "auto" : `${box.bottom + 6}px`;
  popup.style.bottom = isAbove ? `${clientHeight - box.top + 6}px` : "auto";
  popup.style.transformOrigin = isAbove ? "bottom" : "top";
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
