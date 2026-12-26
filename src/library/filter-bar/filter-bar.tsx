"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/library/button/button";
import { Drawer } from "@/library/drawer/drawer";
import { Popover } from "@/library/popover/popover";
import { SearchField } from "@/library/search-field/search-field";

export type FilterOption = {
  value: string;
  label: string;
  /** How many the list would show. Leave it out while it loads. */
  count?: number;
};

export type Filter = {
  /** Its name in the address. */
  name: string;
  /** What it asks, in a word, such as "Kind". */
  label: string;
  options: readonly FilterOption[];
  /** The chosen one. Empty means all of them. */
  value?: string;
  /** The choice that takes the filter away. */
  anyLabel?: string;
};

/** What is typed and chosen, by name. Empty means nothing. */
export type FilterValues = Record<string, string>;

export interface FilterBarProps extends Omit<
  ComponentProps<"form">,
  "onChange" | "action" | "children"
> {
  /** The page it filters, where the form goes without scripts. Left out, it is this one. */
  action?: string;
  search?: {
    name: string;
    /** On the field, such as "Search notes". */
    label: string;
    value?: string;
  };
  /** Two to five of them, the most used first. */
  filters: readonly Filter[];
  /** Called with everything that is typed and chosen. Without it, a choice opens the address. */
  onChange?: (values: FilterValues, how: { isTyping: boolean }) => void;
  /** The page without any filter, for the link that clears them. */
  clearHref?: string;
  clearLabel?: string;
  /** How many there are now, such as "9 notes". It is read out, and stands on the button of the drawer. */
  resultLabel?: string;
  /** On a phone, the button that opens the filters. */
  filterLabel?: string;
  /** What that button says with some chosen. */
  getChosenLabel?: (count: number) => string;
  /** Goes before resultLabel, and on the button that stands there without scripts. */
  showLabel?: string;
  /** How long it waits after the last letter, in milliseconds. */
  delay?: number;
}

export function FilterBar({
  action,
  search,
  filters,
  onChange,
  clearHref,
  clearLabel = "Clear",
  resultLabel,
  filterLabel = "Filter",
  getChosenLabel = (count) => `${filterLabel}, ${count} chosen`,
  showLabel = "Show",
  delay = 300,
  onSubmit,
  className,
  ref,
  ...props
}: FilterBarProps) {
  const form = useRef<HTMLFormElement>(null);
  useImperativeHandle(ref, () => form.current as HTMLFormElement, []);

  const given: FilterValues = Object.fromEntries([
    ...(search ? [[search.name, search.value ?? ""]] : []),
    ...filters.map(({ name, value = "" }) => [name, value]),
  ]);
  const givenKey = getKey(given);
  const [values, setValues] = useState(given);
  const [seenKey, setSeenKey] = useState(givenKey);
  /** What went out and hasn't come back through the props. */
  const [sent, setSent] = useState<readonly string[]>([]);
  /** Goes up with each letter, and is 0 once it was told. */
  const [letters, setLetters] = useState(0);
  if (givenKey !== seenKey) {
    setSeenKey(givenKey);
    const at = sent.indexOf(givenKey);
    setSent(sent.slice(at + 1));
    // An answer to an earlier letter doesn't take back the later ones.
    if (at === -1) {
      setSent([]);
      setValues(given);
    }
  }

  function tell(next: FilterValues, isTyping = false) {
    setLetters(0);
    if (onChange) {
      const key = getKey(next);
      // Back to what the props say: an answer to what went out before may never
      // come, and must not be mistaken for one later.
      setSent((all) => (key === givenKey ? [] : [...all, key].slice(-20)));
      onChange(next, { isTyping });
    } else if (!isTyping) form.current?.requestSubmit();
  }
  const tellLate = useEffectEvent(() => tell(values, true));
  useEffect(() => {
    if (letters === 0) return;
    const timer = setTimeout(() => tellLate(), delay);
    return () => clearTimeout(timer);
  }, [letters, delay]);

  function choose(name: string, value: string) {
    const next = { ...values, [name]: value };
    // The fields have to hold it before the form can go.
    flushSync(() => setValues(next));
    tell(next);
  }

  function clear(names: readonly string[]) {
    const next = { ...values };
    for (const name of names) next[name] = "";
    flushSync(() => setValues(next));
    tell(next);
  }

  const chosen = filters.filter(({ name }) => values[name]);
  const isAny = Object.values(values).some((value) => value !== "");

  function onClear(event: MouseEvent) {
    // A new tab gets the page without filters.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    wasCleared.current = true;
    // Somebody else has dealt with it, such as a page that asks first.
    if (event.defaultPrevented) return;
    if (clearHref !== undefined && !onChange) return;
    event.preventDefault();
    clear(Object.keys(values));
  }

  // The link goes away, so the focus goes to the first of what it cleared.
  const wasCleared = useRef(false);
  useLayoutEffect(() => {
    if (isAny || !wasCleared.current) return;
    wasCleared.current = false;
    if (document.activeElement !== document.body) return;
    form.current
      ?.querySelector<HTMLElement>("input[type=search], [data-filter]")
      ?.focus({ preventScroll: true });
  }, [isAny]);

  const clearClass =
    "relative shrink-0 cursor-pointer touch-manipulation rounded-sm px-1 text-sm font-medium whitespace-nowrap underline decoration-border underline-offset-4 transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:duration-150 pointer-coarse:after:absolute pointer-coarse:after:-inset-x-1 pointer-coarse:after:-inset-y-3";

  return (
    <form
      role="search"
      {...props}
      ref={form}
      method="get"
      action={action}
      onSubmit={(event) => {
        onSubmit?.(event);
        if (event.defaultPrevented || !onChange) return;
        event.preventDefault();
        tell(values);
      }}
      className={cn(
        "@container bg-background px-4 py-3 text-foreground md:px-8",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-2 noscript:items-end">
        {search && (
          <SearchField
            name={search.name}
            label={search.label}
            placeholder={search.label}
            collapsible={false}
            autoComplete="off"
            enterKeyHint="search"
            value={values[search.name]}
            onChange={(event) => {
              const next = { ...values, [search.name]: event.target.value };
              setValues(next);
              if (onChange) setLetters((count) => count + 1);
            }}
            className="min-w-40 flex-1 @2xl:max-w-72"
          />
        )}

        {/* What the form sends. Without scripts it is also what people use. */}
        {filters.map(({ name, label, options, anyLabel = "Any" }) => (
          <label
            key={name}
            className="hidden max-w-full flex-col gap-1.5 text-sm font-medium noscript:flex"
          >
            {label}
            <select
              name={name}
              value={values[name]}
              onChange={(event) => choose(name, event.target.value)}
              className="h-11 max-w-full rounded-lg border border-input bg-card px-3 text-base font-normal text-card-foreground"
            >
              <option value="">{anyLabel}</option>
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.count === undefined
                    ? option.label
                    : `${option.label} (${option.count})`}
                </option>
              ))}
            </select>
          </label>
        ))}
        <Button
          type="submit"
          variant="outline"
          className="hidden h-11 noscript:inline-flex"
        >
          {showLabel}
        </Button>

        <div className="hidden min-w-0 flex-wrap items-center gap-2 @2xl:flex noscript:hidden">
          {filters.map((filter) => (
            <FilterButton
              key={filter.name}
              filter={filter}
              value={values[filter.name] ?? ""}
              onChoose={(value) => choose(filter.name, value)}
            />
          ))}
        </div>
        {isAny &&
          (clearHref === undefined ? (
            <button
              type="button"
              onClick={onClear}
              className={cn(clearClass, "hidden @2xl:block noscript:hidden")}
            >
              {clearLabel}
            </button>
          ) : (
            <a
              href={clearHref}
              onClick={onClear}
              className={cn(
                clearClass,
                "hidden @2xl:block noscript:block noscript:mb-3",
              )}
            >
              {clearLabel}
            </a>
          ))}

        <div className="@2xl:hidden noscript:hidden">
          <Drawer
            title={filterLabel}
            side="bottom"
            trigger={
              <Button variant="outline" className="h-11 border-input">
                {chosen.length > 0
                  ? getChosenLabel(chosen.length)
                  : filterLabel}
              </Button>
            }
            footer={
              <div className="flex flex-wrap items-center gap-2">
                <Button data-close data-show className="h-11 grow">
                  {resultLabel ? `${showLabel} ${resultLabel}` : showLabel}
                </Button>
                {/* It stays, so that nothing moves and the focus has a place. */}
                <Button
                  variant="outline"
                  disabled={chosen.length === 0}
                  onClick={(event) => {
                    event.currentTarget
                      .closest("dialog")
                      ?.querySelector<HTMLElement>("[data-show]")
                      ?.focus({ preventScroll: true });
                    clear(filters.map(({ name }) => name));
                  }}
                  className="h-11"
                >
                  {clearLabel}
                </Button>
              </div>
            }
          >
            <div className="flex flex-col gap-6">
              {filters.map((filter) => (
                <fieldset key={filter.name} className="min-w-0">
                  <legend className="mb-1 font-semibold">{filter.label}</legend>
                  <Choices
                    filter={filter}
                    value={values[filter.name] ?? ""}
                    onChoose={(value) => choose(filter.name, value)}
                    className="-mx-2.5"
                  />
                </fieldset>
              ))}
            </div>
          </Drawer>
        </div>
      </div>
      <span role="status" className="sr-only">
        {resultLabel}
      </span>
    </form>
  );
}

/** The same for "rye" and "rye ", so an address without the space doesn't take
    it away while somebody goes on typing. */
function getKey(values: FilterValues) {
  return JSON.stringify(
    Object.entries(values).map(([name, value]) => [name, value.trim()]),
  );
}

/** Says what is chosen, and opens the choices. */
function FilterButton({
  filter,
  value,
  onChoose,
}: {
  filter: Filter;
  value: string;
  onChoose: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const { label, options } = filter;
  // An address can hold a value that isn't there any more.
  const name = options.find((each) => each.value === value)?.label ?? value;

  return (
    <Popover
      aria-label={label}
      align="start"
      open={open}
      onOpenChange={setOpen}
      className="min-w-56 p-1.5"
      trigger={
        <Button
          data-filter
          variant="outline"
          className={cn(
            "h-11 max-w-full border-input px-3 font-medium *:min-w-0",
            value && "border-foreground",
          )}
        >
          {value ? (
            <span className="min-w-0 truncate">
              <span className="font-normal text-muted-foreground">
                {label}{" "}
              </span>
              {name}
            </span>
          ) : (
            label
          )}
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4 shrink-0 text-muted-foreground"
          >
            <path d="m4 6 4 4 4-4" />
          </svg>
        </Button>
      }
    >
      <Choices
        filter={filter}
        value={value}
        onChoose={onChoose}
        onDone={() => setOpen(false)}
        autoFocus
      />
    </Popover>
  );
}

/** One of many, with how many each would show. */
function Choices({
  filter: { label, options, anyLabel = "Any" },
  value,
  onChoose,
  onDone,
  autoFocus = false,
  className,
}: {
  filter: Filter;
  value: string;
  onChoose: (value: string) => void;
  /** Called when a choice was made with a pointer or Enter, and not on the way with the arrow keys. */
  onDone?: () => void;
  autoFocus?: boolean;
  className?: string;
}) {
  const id = useId();
  const byPointer = useRef(false);
  const all: FilterOption[] = [{ value: "", label: anyLabel }, ...options];
  const isKnown = all.some((option) => option.value === value);

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onPointerDown={() => {
        byPointer.current = true;
      }}
      onKeyDown={(event) => {
        byPointer.current = false;
        if (event.key !== "Enter") return;
        // Enter would send the form.
        event.preventDefault();
        onDone?.();
      }}
      className={cn("flex flex-col", className)}
    >
      {all.map((option, index) => (
        <label
          key={option.value}
          className="relative flex min-h-10 cursor-pointer touch-manipulation items-center gap-2.5 rounded-lg px-2.5 py-1.5 transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:bg-accent hover:text-accent-foreground has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring motion-reduce:duration-150 pointer-coarse:min-h-11"
        >
          <input
            type="radio"
            name={id}
            // Belongs to no form, because the select above sends the value.
            form={`${id}-none`}
            value={option.value}
            checked={option.value === value}
            data-autofocus={
              (autoFocus && (isKnown ? option.value === value : index === 0)) ||
              undefined
            }
            onChange={() => onChoose(option.value)}
            onClick={() => {
              if (byPointer.current) onDone?.();
            }}
            className="peer absolute inset-0 m-0 cursor-[inherit] appearance-none rounded-[inherit] outline-none"
          />
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5 shrink-0 opacity-0 peer-checked:opacity-100"
          >
            <path d="m4.5 10.5 3.5 3.5 7.5-8" />
          </svg>
          <span
            className={cn(
              "min-w-0 grow leading-6 wrap-anywhere peer-checked:font-medium",
              option.count === 0 && "text-muted-foreground",
            )}
          >
            {option.label}
          </span>
          {/* Its place is there before the number is. */}
          {index > 0 && (
            <Count>
              {option.count === undefined
                ? ""
                : option.count.toLocaleString("en")}
            </Count>
          )}
        </label>
      ))}
    </div>
  );
}

function Count({ children }: { children: ReactNode }) {
  return (
    <span className="min-w-8 shrink-0 text-end text-sm text-muted-foreground tabular-nums">
      {children}
    </span>
  );
}
