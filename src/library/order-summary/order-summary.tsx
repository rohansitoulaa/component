"use client";

import {
  useEffect,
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
import { Button } from "@/library/button/button";
import { CountUp } from "@/library/count-up/count-up";
import { Switch } from "@/library/switch/switch";
import { TextArea } from "@/library/text-area/text-area";
import { TextField } from "@/library/text-field/text-field";

export type OrderSummaryItem = {
  id: string;
  name: string;
  /** Such as the size. */
  detail?: ReactNode;
  /** For one, in the currency's smallest unit: 2600 is £26. */
  price: number;
  quantity: number;
};

/** What was wrong with a code. */
export type OrderSummaryCodeProblem = {
  text: string;
  /** The code they may have meant. A press tries that one. */
  suggestion?: string;
};

export interface OrderSummaryProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title?: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2 | 3;
  items: readonly OrderSummaryItem[];
  /** What comes between the things and the total, such as delivery. 0 is free. One that takes something off is below zero. */
  lines?: readonly { label: string; amount: number }[];
  /** What is paid, in the smallest unit. */
  total: number;
  /** Under the total, such as "£26.67 of that is VAT." */
  taxNote?: ReactNode;
  /** Hides the prices and shows the note, as the person who gets it will see. Leave it out and the switch keeps its own. */
  present?: boolean;
  onPresentChange?: (present: boolean) => void;
  /** The note on the slip. Leave it out and the field keeps its own. */
  note?: string;
  onNoteChange?: (note: string) => void;
  /** The most characters the note can have. */
  maxNote?: number;
  /** Tries a code. Return what's wrong with it, or nothing once lines and total have it. Without this and `action` there is no field for one. */
  onCode?: (
    code: string,
  ) => void | OrderSummaryCodeProblem | Promise<void | OrderSummaryCodeProblem>;
  /** The address the form posts to. A server action can't be passed here. It gets `code`, so it also works before the scripts load or without them. Without `onCode` it always goes there. Without `action`, the button waits for the scripts. */
  action?: string;
  /** The code in use, such as "SECONDS, £16.00 off". */
  code?: ReactNode;
  onCodeRemove?: () => void;
  /** Whether the note, the switch and the code can still change. */
  editable?: boolean;
  currency?: string;
  /** The language prices are written for. */
  locale?: string;
  presentLabel?: string;
  noteLabel?: string;
  codeLabel?: string;
  useCodeLabel?: string;
  getSuggestionLabel?: (code: string) => string;
  removeCodeLabel?: string;
  noCodeText?: string;
  codeFailedText?: string;
  totalLabel?: string;
  freeText?: string;
  /** The price of one. */
  getEachText?: (price: string) => string;
}

const subscribeToNothing = () => () => {};

export function OrderSummary({
  title = "What’s in the box",
  headingLevel = 2,
  items,
  lines = [],
  total,
  taxNote,
  present: givenPresent,
  onPresentChange,
  note: givenNote,
  onNoteChange,
  maxNote = 200,
  onCode,
  action,
  code,
  onCodeRemove,
  editable = true,
  currency = "GBP",
  locale = "en-GB",
  presentLabel = "It’s a present",
  noteLabel = "A note for the box",
  codeLabel = "A code, if you have one",
  useCodeLabel = "Use it",
  getSuggestionLabel = (suggestion) => `Use ${suggestion}`,
  removeCodeLabel = "Take it off",
  noCodeText = "Type the code first.",
  codeFailedText = "We couldn’t check that code. Try again.",
  totalLabel = "Total",
  freeText = "free",
  getEachText = (price) => `${price} each`,
  className,
  ...props
}: OrderSummaryProps) {
  const Heading = `h${headingLevel}` as const;
  const id = useId();
  const [ownPresent, setOwnPresent] = useState(false);
  const [ownNote, setOwnNote] = useState("");
  const present = givenPresent ?? ownPresent;
  const note = givenNote ?? ownNote;
  const money = getMoney(currency, locale);
  const noteField = useRef<HTMLTextAreaElement>(null);

  function changeNote(next: string) {
    setOwnNote(next);
    onNoteChange?.(next);
  }

  // A note typed before the scripts came is in the field, but not here.
  const readNote = useEffectEvent(() => {
    const typed = noteField.current?.value ?? note;
    if (typed !== note) changeNote(typed);
  });
  useLayoutEffect(() => readNote(), []);

  /** Goes, but keeps its room. Nothing that's hidden can be copied or read out. */
  const price = cn(
    "transition-[opacity,visibility] duration-300 ease-(--ease) motion-reduce:duration-150",
    present && "invisible opacity-0",
  );

  return (
    <section
      aria-labelledby={`${id}-title`}
      {...props}
      className={cn(
        "bg-background px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        className,
      )}
    >
      <div className="mx-auto grid w-full max-w-7xl items-start gap-x-8 gap-y-6 lg:grid-cols-12">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-6 gap-y-2 lg:col-span-7">
          <Heading
            id={`${id}-title`}
            className="min-w-0 text-3xl leading-tight font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl"
          >
            {title}
          </Heading>
          {editable && (
            <label className="flex min-h-11 min-w-0 cursor-pointer items-center gap-3 text-base">
              <Switch
                checked={present}
                onCheckedChange={(next) => {
                  setOwnPresent(next);
                  onPresentChange?.(next);
                }}
              />
              <span className="min-w-0 wrap-anywhere">{presentLabel}</span>
            </label>
          )}
        </div>

        <div className="min-w-0 rounded-xl border border-border bg-card p-4 text-base text-card-foreground tabular-nums md:p-6 lg:col-span-7 lg:row-start-2">
          <ul>
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-baseline justify-between gap-4 border-b border-border py-3 first:pt-0"
              >
                <div className="min-w-0 wrap-anywhere">
                  <p className="text-lg leading-snug font-semibold">
                    {item.quantity} × {item.name}
                  </p>
                  <p className="text-muted-foreground">
                    {item.detail}
                    <span className={price}>
                      {item.detail && ", "}
                      {getEachText(money.format(item.price))}
                    </span>
                  </p>
                </div>
                <p className={cn("shrink-0", price)}>
                  {money.format(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>
          {/* The sum and the note share one place, so the slip keeps its size. */}
          <div className="grid pt-4 *:col-start-1 *:row-start-1">
            <div className={price}>
              <dl className="space-y-1">
                {lines.map(({ label, amount }) => (
                  <div key={label} className="flex justify-between gap-4">
                    <dt className="min-w-0 wrap-anywhere">{label}</dt>
                    <dd className="shrink-0">
                      {amount === 0 ? freeText : money.format(amount)}
                    </dd>
                  </div>
                ))}
                <div className="flex justify-between gap-4 text-lg font-semibold">
                  <dt className="min-w-0 wrap-anywhere">{totalLabel}</dt>
                  <dd className="shrink-0">
                    <CountUp
                      value={total / money.unit}
                      from={total / money.unit}
                      decimals={money.decimals}
                      duration={250}
                      locale={locale}
                      format={{ style: "currency", currency }}
                    />
                  </dd>
                </div>
              </dl>
              {taxNote && (
                <p className="mt-1 text-muted-foreground">{taxNote}</p>
              )}
            </div>
            {present && <Note text={note} />}
          </div>
        </div>

        {editable && (present || onCode || action) && (
          <div className="min-w-0 space-y-6 lg:col-span-5 lg:row-start-2 xl:col-span-4 xl:col-start-9">
            {(onCode || action) && (
              <Code
                code={code}
                onCode={onCode}
                action={action}
                onRemove={onCodeRemove}
                label={codeLabel}
                useLabel={useCodeLabel}
                getSuggestionLabel={getSuggestionLabel}
                removeLabel={removeCodeLabel}
                noCodeText={noCodeText}
                failedText={codeFailedText}
              />
            )}
            {present && (
              <TextArea
                ref={noteField}
                name="note"
                label={noteLabel}
                value={note}
                maxLength={maxNote}
                showCount
                minRows={3}
                onChange={(event) => changeNote(event.target.value)}
                className="transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150 starting:opacity-0"
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/** Written word by word when it appears. What is typed later is there at once. */
function Note({ text }: { text: string }) {
  const [first] = useState(text);
  const isNew = text === first;
  return (
    <p className="text-xl leading-snug font-medium whitespace-pre-wrap wrap-anywhere">
      {text.split(/(\s+)/).map((word, index) => (
        <span
          key={index}
          className={cn(
            isNew &&
              "transition-opacity duration-200 ease-(--ease) motion-reduce:duration-150 starting:opacity-0",
          )}
          style={
            isNew ? { transitionDelay: `${150 + index * 20}ms` } : undefined
          }
        >
          {word}
        </span>
      ))}
    </p>
  );
}

function Code({
  code,
  onCode,
  action,
  onRemove,
  label,
  useLabel,
  getSuggestionLabel,
  removeLabel,
  noCodeText,
  failedText,
}: {
  code?: ReactNode;
  onCode: OrderSummaryProps["onCode"];
  action?: string;
  onRemove?: () => void;
  label: string;
  useLabel: string;
  getSuggestionLabel: (code: string) => string;
  removeLabel: string;
  noCodeText: string;
  failedText: string;
}) {
  const [typed, setTyped] = useState("");
  const [problem, setProblem] = useState<OrderSummaryCodeProblem>();
  const [checking, setChecking] = useState(false);
  const isChecking = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const submit = useRef<HTMLButtonElement>(null);
  const hadFocus = useRef(false);
  const isUsed = Boolean(code);
  /** False in the server's HTML, and until the scripts have taken over. */
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  // A code typed before the scripts came is in the field, but not here.
  const readField = useEffectEvent(() =>
    setTyped(box.current?.querySelector("input")?.value ?? ""),
  );
  useLayoutEffect(() => readField(), []);

  // The field and the button take turns, and focus goes along.
  useEffect(() => {
    const now = document.activeElement;
    // Someone who has moved on since keeps their place.
    const isFree = now === document.body || box.current?.contains(now);
    if (hadFocus.current && isFree) {
      box.current?.querySelector<HTMLElement>("input, button")?.focus();
    }
    hadFocus.current = false;
  }, [isUsed]);

  async function send(text: string) {
    if (isChecking.current) return;
    const trimmed = text.trim();
    // Asked now, as the page may have the code before the answer is in.
    hadFocus.current = box.current?.contains(document.activeElement) ?? false;
    let found: OrderSummaryCodeProblem | void = { text: noCodeText };
    if (trimmed) {
      isChecking.current = true;
      setChecking(true);
      setProblem(undefined);
      try {
        found = await onCode?.(trimmed);
      } catch {
        found = { text: failedText };
      }
      isChecking.current = false;
      setChecking(false);
    }
    setProblem(found || undefined);
    if (!found) {
      setTyped("");
      return;
    }
    hadFocus.current = false;
    if (box.current?.contains(document.activeElement)) {
      box.current.querySelector("input")?.focus();
    }
  }

  return (
    <div ref={box}>
      {isUsed ? (
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p role="status" className="min-w-0 text-base wrap-anywhere">
            {code}
          </p>
          {onRemove && (
            <Button
              variant="outline"
              className="h-11"
              onClick={() => {
                hadFocus.current = true;
                onRemove();
              }}
            >
              {removeLabel}
            </Button>
          )}
        </div>
      ) : (
        <form
          // The browser asks for a code until this does.
          noValidate={ready}
          method="post"
          action={action}
          onSubmit={(event: FormEvent) => {
            // Nobody here takes it, so the browser sends it to `action`.
            if (!onCode && action && typed.trim()) return;
            event.preventDefault();
            send(typed);
          }}
        >
          <div className="flex items-start gap-2">
            <TextField
              name="code"
              required={!ready}
              requiredMark={false}
              label={label}
              value={typed}
              readOnly={checking}
              error={problem?.text}
              autoComplete="off"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              onChange={(event) => {
                setTyped(event.target.value);
                setProblem(undefined);
              }}
              className="min-w-0"
            />
            <Button
              ref={submit}
              type="submit"
              variant="secondary"
              loading={checking}
              // Level with the field, below its label.
              // Without an `action` a press would only reload the page. The wait
              // until the scripts are here is short, and it doesn't show.
              disabled={!ready && !action}
              className="mt-[1.625rem] h-11 shrink-0 disabled:cursor-pointer disabled:opacity-100"
            >
              {useLabel}
            </Button>
          </div>
          {problem?.suggestion && (
            <Button
              variant="outline"
              className="mt-2 h-11 max-w-full"
              onClick={() => {
                // This button goes, so focus waits on the one that stays.
                submit.current?.focus();
                setTyped(problem.suggestion ?? "");
                send(problem.suggestion ?? "");
              }}
            >
              {getSuggestionLabel(problem.suggestion)}
            </Button>
          )}
        </form>
      )}
    </div>
  );
}

/** Prices are whole numbers of the smallest unit. This writes them out. */
function getMoney(currency: string, locale: string) {
  const exact = new Intl.NumberFormat(locale, { style: "currency", currency });
  const decimals = exact.resolvedOptions().maximumFractionDigits ?? 2;
  const unit = 10 ** decimals;
  return {
    unit,
    decimals,
    format: (price: number) => exact.format(price / unit),
  };
}
