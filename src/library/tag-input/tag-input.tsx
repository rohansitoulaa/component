"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export interface TagInputProps extends Omit<
  ComponentProps<"input">,
  "type" | "size" | "value" | "defaultValue"
> {
  /** What is being listed. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** The items, when the parent keeps the state. */
  value?: readonly string[];
  /** The starting items, when the field keeps its own. */
  defaultValue?: readonly string[];
  /** Called with all the items after one is added or removed. */
  onValueChange?: (tags: string[]) => void;
  /** The most items allowed. Shows a count. */
  maxTags?: number;
  /** Help shown under the field. An error takes its place. */
  hint?: ReactNode;
  /** What's wrong. A new one shakes the field once. */
  error?: string;
  /** Shows a star after the label when `required` is set. Turn it off where `required` comes and goes. */
  requiredMark?: boolean;
  /** Styles the outer element. The rest of the props go to the input. */
  className?: string;
}

export function TagInput({
  label,
  value,
  defaultValue = [],
  onValueChange,
  maxTags = Infinity,
  hint,
  error,
  className,
  id,
  ref,
  name,
  form,
  disabled,
  readOnly,
  required,
  placeholder,
  onChange,
  onKeyDown,
  onPaste,
  onBlur,
  "aria-describedby": describedBy,
  requiredMark = true,
  ...props
}: TagInputProps) {
  const ownId = useId();
  const inputId = id ?? ownId;
  const messageId = `${ownId}-message`;
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [ownTags, setOwnTags] = useState(defaultValue);
  const tags = value ?? ownTags;
  const [initial] = useState(tags);
  const [draft, setDraft] = useState("");
  /** Said by screen readers. */
  const [news, setNews] = useState("");
  const reducedMotion = useReducedMotion();
  const full = tags.length >= maxTags;

  useImperativeHandle(ref, () => input.current as HTMLInputElement, []);

  function change(next: readonly string[]) {
    setOwnTags(next);
    onValueChange?.([...next]);
  }

  const reset = useEffectEvent(() => {
    setDraft("");
    if (tags !== initial) change(initial);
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

  /** Found by its text, because a removed chip stays while it shrinks. */
  function getChip(tag: string | undefined) {
    const chips = box.current?.querySelectorAll("li") ?? [];
    return [...chips].find((chip) => chip.dataset.tag === tag);
  }

  /** Adds what fits, skips repeats and returns what was left over. */
  function add(items: string[]) {
    const next = [...tags];
    const leftOver: string[] = [];
    for (const item of items.map((text) => text.trim()).filter(Boolean)) {
      const twin = next.findIndex(
        (tag) => tag.toLowerCase() === item.toLowerCase(),
      );
      if (twin !== -1) nudge(getChip(next[twin]));
      else if (next.length < maxTags) next.push(item);
      else leftOver.push(item);
    }
    if (next.length > tags.length) {
      setNews(`${next.slice(tags.length).join(", ")} added`);
      change(next);
    }
    return leftOver.join(", ");
  }

  function remove(index: number) {
    // The button that was pressed goes away, so focus moves to a neighbour.
    if (getChip(tags[index])?.contains(document.activeElement)) {
      const neighbour = getChip(tags[index + 1] ?? tags[index - 1]);
      (neighbour?.querySelector("button") ?? input.current)?.focus();
    }
    setNews(`${tags[index]} removed`);
    change(tags.filter((_, at) => at !== index));
  }

  return (
    <div className={cn("w-full text-left", className)}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium">
          {label}
          {required && requiredMark && <span aria-hidden> *</span>}
        </label>
      )}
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
          "relative flex min-h-11 cursor-text flex-wrap gap-1.5 rounded-lg border border-input bg-card p-1.5 text-base text-card-foreground transition-colors duration-(--duration) ease-(--ease) has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50 has-[input:focus]:border-foreground motion-reduce:duration-150",
          error && "not-has-[input:focus]:border-destructive",
        )}
      >
        <ul
          aria-label="Added"
          className={cn("contents", tags.length === 0 && "hidden")}
        >
          <AnimatePresence
            initial={false}
            // With reduced motion the others wait until a removed chip has faded.
            mode={reducedMotion ? "sync" : "popLayout"}
          >
            {tags.map((tag, index) => (
              <motion.li
                key={tag}
                data-tag={tag}
                layout={reducedMotion ? false : "position"}
                initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{
                  opacity: 0,
                  scale: reducedMotion ? 1 : 0.9,
                  transition: { duration: reducedMotion ? 0.15 : 0.1 },
                }}
                transition={
                  reducedMotion
                    ? { duration: 0.15 }
                    : { type: "spring", visualDuration: 0.18, bounce: 0.3 }
                }
                className="flex h-[30px] max-w-full items-center rounded-md bg-secondary pl-2.5 text-sm text-secondary-foreground"
              >
                <span title={tag} className="truncate">
                  {tag}
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${tag}`}
                  disabled={disabled || readOnly}
                  onClick={() => remove(index)}
                  className="relative grid h-full w-7 shrink-0 cursor-pointer place-items-center rounded-md transition-[color,scale] duration-(--duration) ease-(--ease) motion-safe:enabled:active:scale-95 after:absolute after:-inset-y-1.5 after:inset-x-0 hover:text-destructive focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed motion-reduce:transition-[color] motion-reduce:duration-150"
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
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <input
          enterKeyHint="enter"
          autoComplete="off"
          {...props}
          ref={input}
          id={inputId}
          form={form}
          type="text"
          value={draft}
          disabled={disabled}
          // What didn't fit can still be changed or deleted.
          readOnly={readOnly || (full && draft === "")}
          required={required && tags.length === 0}
          placeholder={tags.length === 0 ? placeholder : undefined}
          onChange={(event) => {
            onChange?.(event);
            const parts = event.target.value.split(",");
            // Phones don't report the comma key, so look for it in the text.
            if (parts.length === 1 || full) {
              // Only spaces would count as filled in for `required`.
              const blank = event.target.value.trim() === "";
              return setDraft(blank ? "" : event.target.value);
            }
            const rest = (parts.pop() ?? "").trimStart();
            setDraft([add(parts), rest].filter(Boolean).join(", "));
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented || readOnly) return;
            // Enter also picks a suggestion while writing in some languages.
            // Safari only says so with the key code.
            if (event.nativeEvent.isComposing || event.keyCode === 229) return;
            if (event.key === "Enter" && draft.trim()) {
              event.preventDefault();
              setDraft(add(draft.split(",")));
            } else if (
              event.key === "Backspace" &&
              draft === "" &&
              tags.length > 0 &&
              // Holding it to clear the text shouldn't run on into the chips.
              !event.repeat
            ) {
              event.preventDefault();
              remove(tags.length - 1);
            }
          }}
          onPaste={(event) => {
            onPaste?.(event);
            const text = event.clipboardData.getData("text");
            if (event.defaultPrevented || readOnly || full) return;
            if (!/[,\n\t]/.test(text)) return;
            event.preventDefault();
            const { selectionStart, selectionEnd } = event.currentTarget;
            const before = draft.slice(0, selectionStart ?? draft.length);
            const after = draft.slice(selectionEnd ?? draft.length);
            setDraft(add(`${before}${text}${after}`.split(/[,\n\t]/)));
          }}
          onBlur={(event) => {
            onBlur?.(event);
            // What was typed counts, even without Enter.
            if (document.activeElement !== input.current && draft.trim()) {
              setDraft(add(draft.split(",")));
            }
          }}
          aria-invalid={error ? true : props["aria-invalid"]}
          aria-describedby={joinIds(describedBy, (error || hint) && messageId)}
          className="h-[30px] min-w-20 grow basis-20 bg-transparent px-1.5 text-base placeholder:text-muted-foreground focus:outline-hidden disabled:cursor-not-allowed"
        />
      </div>
      {name &&
        tags.map((tag) => (
          <input
            key={tag}
            type="hidden"
            name={name}
            value={tag}
            form={form}
            disabled={disabled}
          />
        ))}
      <div className="flex justify-between gap-4 text-sm">
        <div
          id={messageId}
          aria-live="polite"
          className="min-w-0 text-pretty wrap-anywhere"
        >
          {error ? (
            <p className="mt-1.5 text-destructive transition-[opacity,translate] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:-translate-y-1 starting:opacity-0">
              {error}
            </p>
          ) : (
            hint && <p className="mt-1.5 text-muted-foreground">{hint}</p>
          )}
        </div>
        {maxTags !== Infinity && (
          <p
            className={cn(
              "mt-1.5 shrink-0 text-muted-foreground tabular-nums",
              full && "text-foreground",
            )}
          >
            {tags.length} / {maxTags}
          </p>
        )}
      </div>
      <p role="status" className="sr-only">
        {news}
      </p>
    </div>
  );
}

/** Points out the chip that is already there. */
function nudge(element: Element | undefined) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element?.animate(
    { scale: ["1", "1.12", "1"] },
    { duration: 200, easing: "ease-out" },
  );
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
