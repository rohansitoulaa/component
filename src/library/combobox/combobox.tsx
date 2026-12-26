"use client";

import {
  memo,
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
  sm: "min-h-9 text-sm pointer-coarse:text-base",
  md: "min-h-11 text-base",
  lg: "min-h-13 text-lg",
};

const words = {
  open: "Show the list",
  none: "Nothing found",
  searching: "Searching…",
  failed: "The list didn’t load.",
  retry: "Try again",
  add: (text: string) => `Add “${text}”`,
  found: (count: number) => (count === 1 ? "1 found" : `${count} found`),
  chosen: "Chosen",
  remove: (label: string) => `Remove ${label}`,
  added: (label: string) => `${label} added`,
  removed: (label: string) => `${label} removed`,
  /** For a new one that was chosen before. */
  already: "Already chosen",
  notInList: "Choose one from the list.",
  orAdd: "Choose one from the list, or add it.",
};

export type ComboboxTexts = typeof words;

export interface ComboboxOption {
  value: string;
  label: string;
  /** A few words that tell two alike options apart. They are searched too. */
  detail?: string;
  disabled?: boolean;
}

export interface ComboboxProps extends Omit<
  ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "type" | "size" | "children"
> {
  /** What to choose from, in order. With `loadOptions`, only the ones that are chosen from the start. */
  options?: readonly ComboboxOption[];
  /** Asks a server for the options that fit what was typed. The signal says when the answer is no longer needed. Opening the list asks again. */
  loadOptions?: (
    query: string,
    signal: AbortSignal,
  ) => Promise<readonly ComboboxOption[]>;
  /** What the field is for. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** Lets people choose several. */
  multiple?: boolean;
  /** Lets people add what isn't in the list. Its text is the value. */
  allowNew?: boolean;
  /** The chosen values, when the parent keeps them. One at most without `multiple`. */
  value?: readonly string[];
  /** The values it starts with. */
  defaultValue?: readonly string[];
  /** Called with the chosen values. */
  onValueChange?: (value: string[]) => void;
  /** Help shown under the field. An error takes its place. */
  hint?: ReactNode;
  /** What's wrong. A new one shakes the field once. */
  error?: string;
  /** Shows a star after the label when `required` is set. Turn it off where `required` comes and goes. */
  requiredMark?: boolean;
  /** How tall the field is. */
  size?: "sm" | "md" | "lg";
  /** Any of the words, to change or translate them. */
  texts?: Partial<ComboboxTexts>;
  /** Styles the outer element. The rest of the props go to the text field. */
  className?: string;
}

type Item = ComboboxOption & { action?: "add" | "retry" };

const nobody: readonly string[] = [];
const nothing: readonly ComboboxOption[] = [];
const subscribeToNothing = () => () => {};
/** So many rows are there at first, and are added when somebody scrolls. */
const pageLength = 60;

export function Combobox({
  options = nothing,
  loadOptions,
  label,
  multiple = false,
  allowNew = false,
  value,
  defaultValue = nobody,
  onValueChange,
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
}: ComboboxProps) {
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

  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement, []);

  const [own, setOwn] = useState(defaultValue);
  const chosen = value ?? own;
  const [initial] = useState(chosen);
  /** The options that were chosen, whose names a new search may not have. */
  const [picked, setPicked] = useState<readonly ComboboxOption[]>([]);
  /** What was typed, while that isn't a choice yet. */
  const [draft, setDraft] = useState<string>();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [limit, setLimit] = useState(pageLength);
  /** Whether to say what is wrong. Not while somebody is still typing. */
  const [checked, setChecked] = useState(false);
  /** Said by screen readers. */
  const [news, setNews] = useState("");

  const isTyping = draft !== undefined && (multiple || chosen.length === 0);
  const query = isTyping ? draft.trim() : "";

  /* The options from the server. */
  const [answer, setAnswer] = useState<{
    key: string;
    options: readonly ComboboxOption[];
    failed?: boolean;
  }>();
  const [attempt, setAttempt] = useState(0);
  const key = `${attempt} ${query}`;
  const isLoading = !!loadOptions && answer?.key !== key;
  const hasFailed = !isLoading && !!answer?.failed;
  const [ask] = useState(takeLatest);
  const load = useEffectEvent(() =>
    ask(
      (signal) => loadOptions?.(query, signal) ?? Promise.resolve(nothing),
      (found) => {
        setAnswer({ key, options: found });
        setLimit(pageLength);
        setActive(
          query
            ? getFirst(found, query)
            : multiple
              ? -1
              : found.findIndex((each) => each.value === chosen[0]),
        );
        list.current?.scrollTo(0, 0);
      },
      () => setAnswer({ key, options: nothing, failed: true }),
    ),
  );
  const isAsking = open && isLoading;
  useEffect(() => {
    if (!isAsking) return;
    let stop: (() => void) | undefined;
    // Only once the typing pauses. The first list comes without a wait.
    const timer = setTimeout(
      () => {
        stop = load();
      },
      key.endsWith(" ") ? 0 : 250,
    );
    return () => {
      clearTimeout(timer);
      stop?.();
    };
  }, [isAsking, key]);

  const searchable = useMemo(
    () =>
      options.map((option) => ({
        option,
        text: simplify(`${option.label} ${option.detail ?? ""}`),
      })),
    [options],
  );
  const matches = useMemo(
    () =>
      loadOptions ? (answer?.options ?? nothing) : find(searchable, query),
    [loadOptions, answer, searchable, query],
  );
  const twin = matches.find(
    (each) => simplify(each.label) === simplify(query) && !each.disabled,
  );
  const labelOf = (each: string) =>
    [picked, options, matches]
      .flatMap((some) => some.find((option) => option.value === each) ?? [])
      .at(0)?.label ?? each;
  /** Whether one with this name is chosen already. */
  function isChosen(typed: string) {
    return chosen.some((each) => simplify(labelOf(each)) === simplify(typed));
  }

  /** Whether the list ends with a row that adds these words. */
  function canAdd(found: readonly ComboboxOption[], typed: string) {
    const isThere = found.some(
      (each) => simplify(each.label) === simplify(typed),
    );
    return allowNew && typed !== "" && !isThere && !isChosen(typed);
  }

  /** The row that Enter takes: the first match, or adding when there is none. */
  function getFirst(found: readonly ComboboxOption[], typed: string) {
    const first = found.findIndex((each) => !each.disabled);
    return first === -1 && canAdd(found, typed) ? found.length : first;
  }

  const hasAdd = !isLoading && canAdd(matches, query);
  const items: readonly Item[] = useMemo(() => {
    if (hasFailed) return [{ value: "", label: "", action: "retry" }];
    if (!hasAdd) return matches;
    return [...matches, { value: query, label: query, action: "add" }];
  }, [hasFailed, hasAdd, query, matches]);
  const shownItems = items.slice(0, Math.max(limit, active + 20));

  const written = isTyping
    ? draft
    : multiple || chosen.length === 0
      ? ""
      : labelOf(chosen[0]);

  const isLeftOver = query !== "";
  const leftOverText = allowNew ? text.orAdd : text.notInList;
  const message = error || (checked && isLeftOver && !open ? leftOverText : "");

  function change(next: readonly string[]) {
    if (next.join("\n") === chosen.join("\n")) return;
    setOwn(next);
    onValueChange?.([...next]);
  }

  function show(at?: number) {
    if (open || disabled) return;
    const first = chosen.length > 0 && !isTyping ? chosen[0] : undefined;
    const start =
      at ??
      (multiple || loadOptions
        ? -1
        : items.findIndex((each) => each.value === first));
    // The source may be another one by now, such as the towns of a new country.
    setAnswer(undefined);
    setActive(start);
    setLimit(pageLength);
    setChecked(false);
    setOpen(true);
  }

  function hide() {
    setOpen(false);
    setActive(-1);
  }

  function choose(item: Item) {
    if (item.disabled) return;
    if (item.action === "retry") {
      setAttempt(attempt + 1);
      setActive(-1);
      return;
    }
    const has = !item.action && chosen.includes(item.value);
    setPicked([
      ...picked.filter((each) => chosen.includes(each.value)),
      { value: item.value, label: item.label },
    ]);
    setDraft(undefined);
    setChecked(false);
    if (!multiple) {
      hide();
      return change([item.value]);
    }
    setNews(has ? text.removed(item.label) : text.added(item.label));
    // The whole list is back, so the highlight has another place.
    if (query) setActive(-1);
    change(
      has
        ? chosen.filter((each) => each !== item.value)
        : [...new Set([...chosen, item.value])],
    );
  }

  function remove(index: number) {
    const chips = box.current?.querySelectorAll<HTMLElement>("li button");
    // The button that was pressed goes away, so focus moves to a neighbour.
    if (chips?.[index] === document.activeElement) {
      (chips[index + 1] ?? chips[index - 1] ?? input.current)?.focus();
    }
    setNews(text.removed(labelOf(chosen[index])));
    change(chosen.filter((_, at) => at !== index));
  }

  function type(typed: string) {
    // Only spaces would count as filled in for `required`.
    setDraft(typed.trim() ? typed : multiple ? undefined : "");
    // What stands in the field is what is sent, so the old choice is gone.
    if (!multiple) change([]);
    setChecked(false);
    setLimit(pageLength);
    if (!open) setAnswer(undefined);
    setOpen(true);
    const next = typed.trim();
    setActive(
      next && !loadOptions ? getFirst(find(searchable, next), next) : -1,
    );
    list.current?.scrollTo(0, 0);
  }

  /** When the name was typed in full, that is a choice too. */
  function settle() {
    if (query && twin && !isLoading) {
      if (!chosen.includes(twin.value)) return choose(twin);
      setDraft(undefined);
    } else if (query && isChosen(query)) setDraft(undefined);
    setChecked(true);
  }

  function move(step: number) {
    let next = active;
    for (let left = Math.abs(step); left > 0;) {
      const at = next + Math.sign(step);
      if (at < 0 || at >= items.length) break;
      next = at;
      if (!items[at].disabled) left--;
    }
    // At the end there may be only ones that can't be chosen.
    if (next >= 0 && !items[next].disabled) setActive(next);
  }

  // The browser holds the form back, and says why.
  const problem = isLeftOver ? leftOverText : "";
  useEffect(() => {
    input.current?.setCustomValidity(problem);
  }, [problem]);

  // What was typed before the scripts came is in the field, but not here.
  const adopt = useEffectEvent(() => {
    const early = input.current?.value ?? "";
    if (early === written) return;
    setDraft(early);
    if (!multiple) change([]);
  });
  useLayoutEffect(() => adopt(), []);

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
    // The field grows with the choices, and the list with the answers.
    const sized = new ResizeObserver(() => follow());
    sized.observe(anchor);
    sized.observe(element);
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
      sized.disconnect();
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
  useLayoutEffect(() => {
    const row = list.current?.querySelector<HTMLElement>(
      `[data-index="${active}"]`,
    );
    const mark = glow.current;
    if (!mark) return;
    if (!open || !row) {
      mark.style.opacity = "0";
      return;
    }
    const isNew = mark.style.opacity !== "1";
    mark.style.transition = byMouse.current && !isNew ? "" : "none";
    mark.style.opacity = "1";
    mark.style.translate = `0 ${row.offsetTop}px`;
    mark.style.height = `${row.offsetHeight}px`;
    if (!byMouse.current) row.scrollIntoView({ block: "nearest" });
    byMouse.current = false;
  }, [active, open, items, limit]);

  const emptyText = query && isChosen(query) ? text.already : text.none;
  const status = !open
    ? ""
    : isLoading
      ? text.searching
      : hasFailed
        ? text.failed
        : matches.length === 0
          ? emptyText
          : text.found(matches.length);

  const nativeProps = {
    name,
    form,
    disabled,
    required,
    "aria-label": ariaLabel,
    "aria-labelledby": label ? labelId : undefined,
    className:
      "hidden w-full rounded-lg border border-input bg-card px-3 py-2 text-base text-card-foreground focus:border-foreground focus:outline-hidden noscript:block",
  };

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
      {!ready &&
        // A plain field where scripts are off. Hidden, it holds the choice that
        // is sent before the scripts have come.
        (loadOptions || allowNew ? (
          <>
            <input
              {...nativeProps}
              type="text"
              list={`${ownId}-options`}
              defaultValue={chosen.join(", ")}
            />
            <datalist id={`${ownId}-options`}>
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </datalist>
          </>
        ) : (
          <select
            {...nativeProps}
            multiple={multiple}
            defaultValue={multiple ? [...chosen] : (chosen[0] ?? "")}
          >
            {!multiple && <option value="">{placeholder}</option>}
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {[option.label, option.detail].filter(Boolean).join(", ")}
              </option>
            ))}
          </select>
        ))}
      <div
        ref={box}
        // The space around the chips belongs to the field.
        onMouseDown={(event) => {
          if (event.target === input.current) return;
          event.preventDefault();
          const onButton = (event.target as Element).closest("button");
          if (!onButton) input.current?.focus();
        }}
        className={cn(
          "flex cursor-text rounded-lg border border-input bg-card text-card-foreground transition-colors duration-(--duration) ease-(--ease) has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50 has-[input:focus]:border-foreground motion-reduce:duration-150 noscript:hidden",
          message && "not-has-[input:focus]:border-destructive",
          sizes[size],
        )}
      >
        <div
          className={cn(
            "flex min-w-0 flex-1 flex-wrap items-center gap-1.5",
            multiple && chosen.length > 0 ? "p-1.5" : "ps-3",
          )}
        >
          {multiple && chosen.length > 0 && (
            <ul aria-label={text.chosen} className="contents">
              {chosen.map((each, index) => (
                <li
                  key={each}
                  className="flex min-h-[30px] max-w-full items-center rounded-md bg-secondary ps-2.5 text-sm text-secondary-foreground transition-[opacity,scale] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:opacity-0 motion-safe:starting:scale-95"
                >
                  <span title={labelOf(each)} className="truncate">
                    {labelOf(each)}
                  </span>
                  <button
                    type="button"
                    aria-label={text.remove(labelOf(each))}
                    disabled={disabled}
                    onClick={() => remove(index)}
                    className="relative grid h-[30px] w-7 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-md transition-[color,scale] duration-(--duration) ease-(--ease) [-webkit-tap-highlight-color:transparent] after:absolute after:-inset-y-1.5 after:inset-x-0 hover:text-destructive focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed motion-safe:enabled:active:scale-95 motion-reduce:transition-colors motion-reduce:duration-150"
                  >
                    <svg aria-hidden viewBox="0 0 16 16" className="size-3.5">
                      <path
                        d="m4 4 8 8M12 4l-8 8"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <input
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="done"
            {...props}
            ref={input}
            id={inputId}
            form={form}
            type="text"
            value={written}
            disabled={disabled}
            // Without scripts this field is hidden, and would hold the form back.
            required={ready && required && chosen.length === 0}
            placeholder={chosen.length === 0 ? placeholder : undefined}
            aria-label={ariaLabel}
            onChange={(event) => type(event.target.value)}
            onClick={(event) => {
              onClick?.(event);
              if (event.defaultPrevented || open) return;
              // A new search takes the place of the old choice.
              if (!isTyping) event.currentTarget.select();
              show();
            }}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              if (event.defaultPrevented) return;
              // Enter also picks a suggestion while writing in some languages.
              // Safari only says so with the key code.
              if (event.nativeEvent.isComposing || event.keyCode === 229)
                return;
              const steps: Record<string, number> = {
                ArrowDown: 1,
                ArrowUp: -1,
                PageDown: 8,
                PageUp: -8,
              };
              if (event.key in steps) {
                event.preventDefault();
                if (event.altKey && event.key === "ArrowUp") return hide();
                if (open) return move(steps[event.key]);
                const first = items.findIndex((each) => !each.disabled);
                show(
                  event.altKey || chosen.length > 0 || loadOptions
                    ? undefined
                    : first,
                );
              } else if (event.key === "Enter") {
                const item = open ? items[active] : undefined;
                if (!item) {
                  // It only clears the field, and doesn't send the form.
                  if (query && isChosen(query)) event.preventDefault();
                  return settle();
                }
                event.preventDefault();
                choose(item);
              } else if (event.key === "Escape" && open) {
                // Only the list closes, and not a dialog around it.
                event.preventDefault();
                event.stopPropagation();
                hide();
              } else if (
                event.key === "Backspace" &&
                multiple &&
                written === "" &&
                chosen.length > 0 &&
                // Holding it to clear the text shouldn't run on into the chips.
                !event.repeat
              ) {
                remove(chosen.length - 1);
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
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={listId}
            aria-activedescendant={
              open && active >= 0 && items[active]
                ? `${ownId}-${active}`
                : undefined
            }
            aria-invalid={message ? true : props["aria-invalid"]}
            aria-describedby={joinIds(
              describedBy,
              (message || hint) && messageId,
            )}
            className="h-[30px] min-w-20 flex-1 basis-20 bg-transparent placeholder:text-muted-foreground focus:outline-hidden disabled:cursor-not-allowed"
          />
        </div>
        <button
          type="button"
          // The arrow keys open it from the field.
          tabIndex={-1}
          aria-label={text.open}
          aria-expanded={open}
          aria-controls={listId}
          disabled={disabled}
          onClick={() => {
            // A finger gets the list without the keyboard in front of it.
            if (matchMedia("(pointer: fine)").matches) input.current?.focus();
            if (open) hide();
            else show();
          }}
          className="grid w-11 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-lg text-muted-foreground transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:text-foreground disabled:cursor-not-allowed motion-reduce:duration-150"
        >
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            className={cn(
              "size-4 transition-[rotate] duration-(--duration) ease-(--ease) motion-reduce:transition-none",
              open && "rotate-180",
            )}
          >
            <path
              d="m4 6 4 4 4-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
      {ready &&
        name &&
        chosen.map((each) => (
          <input
            key={each}
            type="hidden"
            name={name}
            value={each}
            form={form}
            disabled={disabled}
          />
        ))}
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
          aria-multiselectable={multiple || undefined}
          aria-busy={isLoading || undefined}
          onScroll={(event) => {
            const { scrollTop, clientHeight, scrollHeight } =
              event.currentTarget;
            const isNearEnd = scrollTop + clientHeight * 2 > scrollHeight;
            if (isNearEnd && shownItems.length < items.length) {
              setLimit(shownItems.length + pageLength);
            }
          }}
          onPointerMove={(event) => {
            // Rows that move under a mouse at rest are not a choice.
            if (!event.movementX && !event.movementY) return;
            if (event.pointerType !== "mouse") return;
            const at = getIndex(event.target);
            if (at === undefined || at === active || items[at].disabled) return;
            byMouse.current = true;
            setActive(at);
          }}
          onClick={(event) => {
            const at = getIndex(event.target);
            if (at !== undefined) choose(items[at]);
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
          {(hasFailed || (items.length === 0 && open)) && (
            <p
              role="presentation"
              className="px-2 py-1.5 text-muted-foreground"
            >
              {isLoading ? text.searching : hasFailed ? text.failed : emptyText}
            </p>
          )}
          {/* Only while it is open, so a page with many of them stays light. */}
          {open &&
            shownItems.map((item, index) => (
              <Row
                key={(item.action ?? "") + item.value}
                id={`${ownId}-${index}`}
                index={index}
                count={items.length}
                label={
                  item.action === "add"
                    ? text.add(item.label)
                    : item.action === "retry"
                      ? text.retry
                      : item.label
                }
                detail={item.detail}
                disabled={item.disabled}
                isActive={index === active}
                isChosen={!item.action && chosen.includes(item.value)}
                isOld={isLoading}
              />
            ))}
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
      <p role="status" className="sr-only">
        {news}
      </p>
      <p role="status" className="sr-only">
        {status}
      </p>
    </div>
  );
}

/** Only drawn again when something about it changes, so long lists stay quick. */
const Row = memo(function Row({
  id,
  index,
  count,
  label,
  detail,
  disabled,
  isActive,
  isChosen,
  isOld,
}: {
  id: string;
  index: number;
  count: number;
  label: string;
  detail?: string;
  disabled?: boolean;
  isActive: boolean;
  isChosen: boolean;
  isOld: boolean;
}) {
  return (
    <div
      id={id}
      role="option"
      data-index={index}
      aria-selected={isChosen}
      aria-disabled={disabled || undefined}
      aria-setsize={count}
      aria-posinset={index + 1}
      className={cn(
        "relative flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 [-webkit-tap-highlight-color:transparent] pointer-coarse:min-h-11 pointer-coarse:active:bg-foreground/10",
        disabled && "cursor-not-allowed opacity-50",
        isOld && "text-muted-foreground",
        isActive && "forced-colors:text-[HighlightText]",
      )}
    >
      <span className="min-w-0 wrap-anywhere">
        {label}
        {detail && (
          <span className="block text-sm text-muted-foreground">{detail}</span>
        )}
      </span>
      {isChosen && (
        <svg aria-hidden viewBox="0 0 16 16" className="size-4 shrink-0">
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
});

function getIndex(target: EventTarget) {
  const row = (target as Element).closest<HTMLElement>("[data-index]");
  return row ? Number(row.dataset.index) : undefined;
}

/** Without capitals and accents, so "sao" finds "São". */
function simplify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/** The options with all these words. Those that start with them come first. */
function find(
  searchable: readonly { option: ComboboxOption; text: string }[],
  query: string,
) {
  const wanted = simplify(query);
  const parts = wanted.split(/\s+/).filter(Boolean);
  const first: ComboboxOption[] = [];
  const others: ComboboxOption[] = [];
  for (const { option, text } of searchable) {
    if (!parts.every((part) => text.includes(part))) continue;
    (text.startsWith(wanted) ? first : others).push(option);
  }
  return [...first, ...others];
}

/** Asks one thing at a time. The answer to an older question is thrown away. */
export function takeLatest() {
  let current: AbortController | undefined;
  return <Answer,>(
    ask: (signal: AbortSignal) => Promise<Answer>,
    onAnswer: (answer: Answer) => void,
    onFailure: () => void,
  ) => {
    current?.abort();
    const mine = new AbortController();
    current = mine;
    const isOld = () => mine.signal.aborted;
    // Inside a promise, so one that throws at once fails like the others.
    new Promise<Answer>((resolve) => resolve(ask(mine.signal))).then(
      (answer) => !isOld() && onAnswer(answer),
      () => !isOld() && onFailure(),
    );
    return () => mine.abort();
  };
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
