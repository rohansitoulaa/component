"use client";

import { animate } from "motion/react";
import {
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const sizes = {
  sm: { box: "h-9", text: "text-sm pointer-coarse:text-base" },
  md: { box: "h-11", text: "text-base" },
  lg: { box: "h-13", text: "text-lg" },
};

export interface PasswordRule {
  /** What the password needs, such as "A number". */
  label: string;
  test: (password: string) => boolean;
}

export interface PasswordFieldProps extends Omit<
  ComponentProps<"input">,
  "type" | "size"
> {
  /** What the field is for. */
  label?: ReactNode;
  /** Help shown under the field. An error takes its place. */
  hint?: ReactNode;
  /** What's wrong. A new one shakes the field once. */
  error?: string;
  /** Shows a star after the label when `required` is set. Turn it off where `required` comes and goes. */
  requiredMark?: boolean;
  /** A checklist under the field. Each line ticks itself as the password meets it. */
  rules?: readonly PasswordRule[];
  /** How tall the field is. */
  size?: "sm" | "md" | "lg";
  /** How long the characters take to turn over, in milliseconds. */
  revealDuration?: number;
  /** Styles the outer element. The rest of the props go to the input. */
  className?: string;
}

export function PasswordField({
  label = "Password",
  hint,
  error,
  rules,
  size = "md",
  revealDuration = 200,
  className,
  id,
  ref,
  value,
  defaultValue,
  autoComplete = rules ? "new-password" : "current-password",
  onChange,
  "aria-describedby": describedBy,
  requiredMark = true,
  ...props
}: PasswordFieldProps) {
  const ownId = useId();
  const inputId = id ?? ownId;
  const messageId = `${ownId}-message`;
  const rulesId = `${ownId}-rules`;
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState(String(defaultValue ?? ""));
  const text = value === undefined ? typed : String(value);
  const [shown, setShown] = useState(false);
  /** How many characters of a text are readable, while they turn over. */
  const [turn, setTurn] = useState<{ of: string; count: number }>();
  // Another text, from typing or from code, ends the turn.
  const turned = turn?.of === text ? turn.count : undefined;
  const [scrolled, setScrolled] = useState(0);
  const turning = useRef<{ stop: () => void }>(undefined);

  useImperativeHandle(ref, () => input.current as HTMLInputElement, []);
  useLayoutEffect(() => watchValue(input.current, setTyped), []);

  // An error that is there from the start doesn't shake.
  const lastError = useRef(error);
  useEffect(() => {
    if (error && error !== lastError.current) shake(box.current);
    lastError.current = error;
  }, [error]);

  function settle() {
    turning.current?.stop();
    setTurn(undefined);
  }

  const onReset = useEffectEvent(() => {
    settle();
    setShown(false);
    setTyped(input.current?.value ?? "");
  });
  // A sent password is hidden, so the browser doesn't remember it as text.
  const onSubmit = useEffectEvent(() => {
    settle();
    setShown(false);
  });
  useEffect(() => {
    const form = input.current?.form;
    let timer: ReturnType<typeof setTimeout>;
    // The browser empties the field just after the reset event, unless the page
    // calls it off.
    function reset(event: Event) {
      timer = setTimeout(() => {
        if (!event.defaultPrevented) onReset();
      });
    }
    const submit = () => onSubmit();
    form?.addEventListener("reset", reset);
    form?.addEventListener("submit", submit);
    return () => {
      clearTimeout(timer);
      form?.removeEventListener("reset", reset);
      form?.removeEventListener("submit", submit);
    };
  }, []);
  useEffect(() => () => turning.current?.stop(), []);

  function toggle() {
    const field = input.current;
    if (!field) return;
    const next = !shown;
    turning.current?.stop();

    // Changing the type moves the caret to the start, so put it back.
    const { selectionStart, selectionEnd } = field;
    setShown(next);
    if (document.activeElement === field) {
      requestAnimationFrame(() =>
        field.setSelectionRange(selectionStart, selectionEnd),
      );
    }

    if (text === "" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTurn(undefined);
      return;
    }
    setScrolled(field.scrollLeft);
    const from = turned ?? (shown ? text.length : 0);
    turning.current = animate(from, next ? text.length : 0, {
      duration: revealDuration / 1000,
      ease: "linear",
      onUpdate: (count) => setTurn({ of: text, count: Math.round(count) }),
      onComplete: () => setTurn(undefined),
    });
  }

  const met = rules?.filter((rule) => rule.test(text)).length ?? 0;

  return (
    <div className={cn("w-full text-left", className)}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium">
          {label}
          {props.required && requiredMark && <span aria-hidden> *</span>}
        </label>
      )}
      <div ref={box} className="relative">
        <input
          {...props}
          ref={input}
          id={inputId}
          type={shown ? "text" : "password"}
          value={value}
          defaultValue={defaultValue}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          onChange={(event) => {
            settle();
            setTyped(event.target.value);
            onChange?.(event);
          }}
          aria-invalid={error ? true : props["aria-invalid"]}
          aria-describedby={joinIds(
            describedBy,
            (error || hint) && messageId,
            rules && rulesId,
          )}
          className={cn(
            "block w-full min-w-0 rounded-lg border border-input bg-card pr-12 pl-3 text-card-foreground transition-[border-color] duration-(--duration) ease-(--ease) placeholder:text-muted-foreground focus:border-foreground focus:outline-hidden disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:not-focus:border-destructive motion-reduce:duration-150 [&::-ms-reveal]:hidden",
            sizes[size].box,
            sizes[size].text,
            // Browsers tint a field they filled in. This keeps the theme's colours.
            "autofill:shadow-[inset_0_0_0_100px_var(--card)] autofill:[-webkit-text-fill-color:var(--card-foreground)]",
            turned !== undefined &&
              "[-webkit-text-fill-color:transparent] autofill:[-webkit-text-fill-color:transparent]",
          )}
        />
        {turned !== undefined && (
          // A password field shows all of its text or none, so this
          // stands in for it while the characters turn over.
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-y-px right-12 left-[13px] flex items-center overflow-hidden whitespace-pre text-card-foreground",
              sizes[size].text,
            )}
          >
            <span style={{ translate: `${-scrolled}px 0` }}>
              {text.slice(0, turned)}
              {"•".repeat(Math.max(0, text.length - turned))}
            </span>
          </span>
        )}
        <button
          type="button"
          aria-label={shown ? "Hide password" : "Show password"}
          aria-controls={inputId}
          disabled={props.disabled}
          // The caret stays in the field when the button is clicked.
          onMouseDown={(event) => event.preventDefault()}
          onClick={toggle}
          className="absolute inset-y-1 right-1 grid w-9 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors duration-(--duration) ease-(--ease) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:duration-150 pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:size-11 pointer-coarse:after:-translate-1/2"
        >
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5"
          >
            <path d="M2.5 10S5 4.75 10 4.75 17.5 10 17.5 10 15 15.25 10 15.25 2.5 10 2.5 10Z" />
            <circle cx="10" cy="10" r="2.25" />
            <path
              d="m4 16.5 12-13"
              pathLength={1}
              strokeDasharray="1 2"
              className={cn(
                "transition-[stroke-dashoffset,opacity] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150",
                shown
                  ? "opacity-0 [stroke-dashoffset:1]"
                  : "[stroke-dashoffset:0]",
              )}
            />
          </svg>
        </button>
      </div>
      <div
        id={messageId}
        aria-live="polite"
        className="text-sm text-pretty wrap-anywhere"
      >
        {error ? (
          <p className="mt-1.5 text-destructive transition-[opacity,translate] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:-translate-y-1 starting:opacity-0">
            {error}
          </p>
        ) : (
          hint && <p className="mt-1.5 text-muted-foreground">{hint}</p>
        )}
      </div>
      {rules && (
        <>
          <ul id={rulesId} className="mt-2 flex flex-col gap-1 text-sm">
            {rules.map((rule) => (
              <Rule key={rule.label} met={rule.test(text)}>
                {rule.label}
              </Rule>
            ))}
          </ul>
          <p role="status" className="sr-only">
            {text !== "" && `${met} of ${rules.length} met`}
          </p>
        </>
      )}
    </div>
  );
}

function Rule({ met, children }: { met: boolean; children: string }) {
  return (
    <li
      className={cn(
        "flex items-center gap-2 transition-colors duration-(--duration) ease-(--ease) motion-reduce:duration-150",
        met ? "text-foreground" : "text-muted-foreground",
      )}
    >
      <span className="relative grid size-4 shrink-0 place-items-center">
        <span
          aria-hidden
          className={cn(
            "size-1.5 rounded-full bg-current transition-[scale] duration-150 ease-(--ease) motion-reduce:transition-none",
            met && "scale-0",
          )}
        />
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          className="absolute inset-0 text-primary"
        >
          <path
            d="m3 8.5 3.5 3.5L13 5"
            pathLength={1}
            strokeDasharray="1 2"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn(
              "transition-[stroke-dashoffset,opacity] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150",
              met ? "[stroke-dashoffset:0]" : "opacity-0 [stroke-dashoffset:1]",
            )}
          />
        </svg>
      </span>
      {children}
      <span className="sr-only">{met ? "(met)" : "(not met)"}</span>
    </li>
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

/** Also hears about a value set from code, as form libraries do. */
function watchValue(
  input: HTMLInputElement | null,
  onSet: (value: string) => void,
) {
  // React keeps its own one here, so call that and put it back after.
  const own = input && Object.getOwnPropertyDescriptor(input, "value");
  if (!own) return;
  Object.defineProperty(input, "value", {
    ...own,
    set(next: string) {
      own.set?.call(input, next);
      onSet(input.value);
    },
  });
  return () => {
    Object.defineProperty(input, "value", own);
  };
}
