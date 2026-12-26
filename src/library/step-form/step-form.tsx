"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";
import { Alert } from "@/library/alert/alert";
import { Button } from "@/library/button/button";

/** What is wrong, by the `name` of the field. */
export type StepErrors = Record<string, string>;

export type StepAnswer = { label: string; value: ReactNode };

export type FormStep = {
  id: string;
  /** Short, for the list of steps. */
  name: string;
  /** The question over its fields. */
  heading: ReactNode;
  /** The fields. Each has a `name`, and keeps its own value. Show it what is wrong with it. */
  content: (errors: StepErrors) => ReactNode;
  /** Looks at the answers of this step on Continue, and once more before they are sent. What the browser itself checks, such as `required`, needs nothing here. */
  check?: (
    answers: FormData,
    signal: AbortSignal,
  ) => StepErrors | void | Promise<StepErrors | void>;
  /** Said while it looks, such as "Looking at Thursday". */
  checkingText?: string;
  /** What the last step reads back. */
  summary: (answers: FormData) => readonly StepAnswer[];
  /** Leaves it out, because of an answer further up. Then nobody gets its answers, and another step may have fields with the same names. */
  skip?: (answers: FormData) => boolean;
};

export type Submission = {
  /** The same when the same answers are sent again, and until there is an answer, so that the server can keep one booking from becoming two. */
  id: string;
  signal: AbortSignal;
};

/** Why it certainly didn't go through. */
export type StepRefusal = {
  /** By the name of the field. The first step with one of them opens. */
  errors?: StepErrors;
  /** Everything else, as a sentence. */
  problem?: string;
};

const defaultLabels = {
  back: "Back",
  next: "Continue",
  steps: "Steps",
  /** Without a count while a later step may still fall away. */
  step: (at: number, count?: number) =>
    count === undefined ? `Step ${at}` : `Step ${at} of ${count}`,
  review: "Read it back",
  change: "Change",
  changeStep: (name: string) => `Change ${name}`,
  notGiven: "Not given",
  checking: "Looking at your answers",
  checkFailed: "We couldn’t look at this. Try again.",
  keeping: "Keeping your answers",
  kept: "Kept. You can finish this later.",
  notKept: "Not kept. It’s still on this page.",
  /** The button without scripts, if its words depend on the answers. */
  send: "Send",
  sending: "Sending",
  unknown: "We don’t know if this went through.",
  check: "Check",
  /** Without `onCheck`. It has the same id. */
  again: "Try again",
  askingAgain: "Asking",
  stillUnknown: "Still no answer.",
  notSent: "It didn’t go through. Everything is still here.",
  problem: "Something isn’t right yet",
};
export type StepFormLabels = typeof defaultLabels;

export interface StepFormProps extends Omit<
  ComponentProps<"form">,
  "title" | "children" | "onSubmit" | "action"
> {
  title: ReactNode;
  headingLevel?: 1 | 2 | 3 | 4 | 5;
  /** Without the last one, which reads the answers back. */
  steps: readonly FormStep[];
  /** Where somebody goes on, who began earlier. "review" is the last one. Give the fields their values as well. */
  defaultStep?: string;
  onStepChange?: (id: string) => void;
  /** Keeps the answers for later, at each Continue. Only when it is done does the form say so. */
  onKeep?: (
    answers: FormData,
    more: { step: string; signal: AbortSignal },
  ) => Promise<void>;
  /** Done means that it went through. Give back what is wrong if it certainly didn't. Let it fail if no answer came. */
  onSend: (
    answers: FormData,
    submission: Submission,
  ) => Promise<StepRefusal | void>;
  /** The id of one that had no answer when the page was closed. Then the form asks about it before anything else. Needs `onCheck`. */
  unsettledId?: string;
  /** Asks what became of one without an answer. It must not send it. */
  onCheck?: (id: string) => Promise<"sent" | "failed">;
  /** What the last button does, such as "Book Thursday at 9". */
  submitLabel: string | ((answers: FormData) => string);
  /** The question over the answers. */
  reviewHeading?: ReactNode;
  /** Takes the place of the form once it went through. */
  done: ReactNode | ((answers: FormData) => ReactNode);
  /** Where the answers are posted without scripts. */
  action?: string;
  labels?: Partial<StepFormLabels>;
}

const review = "review";

/** `crypto.randomUUID` is only there on secure pages. */
const makeId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

const subscribeToNothing = () => () => {};

/** The answers as one text, to see whether anything changed. */
const toText = (answers: FormData) =>
  JSON.stringify(
    [...answers].map(([name, value]) =>
      typeof value === "string"
        ? [name, value]
        : [name, value.name, value.size, value.lastModified],
    ),
  );

const withoutOne = (errors: StepErrors, name: string) =>
  Object.fromEntries(Object.entries(errors).filter(([each]) => each !== name));

type Status =
  | "still"
  | "checking"
  | "sending"
  /** No answer. Nothing can be sent until somebody has asked. */
  | "unknown"
  | "asking"
  | "stillUnknown"
  | "done";

export function StepForm({
  title,
  headingLevel = 2,
  steps,
  defaultStep,
  onStepChange,
  onKeep,
  onSend,
  unsettledId,
  onCheck,
  submitLabel,
  reviewHeading,
  done,
  action,
  labels,
  className,
  onChange,
  onBlur,
  ...props
}: StepFormProps) {
  const words = { ...defaultLabels, ...labels };
  const Title = `h${headingLevel}` as "h2";
  const Question = `h${headingLevel + 1}` as "h3";
  const formId = useId();
  const titleId = `${formId}-title`;
  const form = useRef<HTMLFormElement>(null);
  const doneBox = useRef<HTMLDivElement>(null);
  /** The browser's own checks go on until the scripts are there. */
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  const ids = [...steps.map(({ id }) => id), review];
  const isUnsettled = Boolean(unsettledId && onCheck);
  const wanted = isUnsettled ? review : defaultStep;
  const first = wanted && ids.includes(wanted) ? wanted : ids[0];
  const [current, setCurrent] = useState(first);
  /** Behind somebody, and not changed since. Nobody gets further than the first one that isn't. After a reload nothing in them has been checked. */
  const [passed, setPassed] = useState<readonly string[]>(() =>
    ids.slice(0, ids.indexOf(first)),
  );
  const [errors, setErrors] = useState<StepErrors>({});
  const [problem, setProblem] = useState<string>();
  const [status, setStatus] = useState<Status>(
    isUnsettled ? "unknown" : "still",
  );
  const [keeping, setKeeping] = useState<"no" | "busy" | "kept" | "failed">(
    "no",
  );
  /** The answers as they were at the last step or change. There are none in the server's HTML. */
  const [answers, setAnswers] = useState<FormData>();
  /** The steps that had fallen away then. */
  const [skipped, setSkipped] = useState<readonly string[]>([]);
  /** Continue goes back to the end, where somebody pressed Change. */
  const isChanging = useRef(false);
  const known = useRef<string>(undefined);
  const isUnsaved = useRef(false);
  const looking = useRef<AbortController>(undefined);
  const keepingNow = useRef<AbortController>(undefined);
  const sending = useRef<AbortController>(undefined);
  /** After a reload only its id is known. */
  const lastSent = useRef<{ id: string; text?: string; answers?: FormData }>(
    unsettledId ? { id: unsettledId } : undefined,
  );

  function getStep(id: string) {
    return form.current?.querySelector(`[data-step="${CSS.escape(id)}"]`);
  }

  /** The answers of the open steps only. One that has fallen away may have fields with the same names, and those would stand in front. */
  function read() {
    const out: string[] = [];
    let now = new FormData(form.current ?? undefined);
    for (const { id, skip } of steps) {
      if (!skip?.(now)) continue;
      out.push(id);
      now = readWithout(form.current, out.map(getStep));
    }
    return { now, skipped: out };
  }
  const getOpen = (without = skipped) => [
    ...steps.map(({ id }) => id).filter((id) => !without.includes(id)),
    review,
  ];

  const open = getOpen();
  const at = open.indexOf(current);
  const isLast = current === review;
  const firstOpen = open.find((id) => !passed.includes(id)) ?? review;
  // A later step may still fall away, so nobody promises how many there are.
  const isSure = steps
    .slice(ids.indexOf(current) + 1)
    .every(({ skip }) => !skip);
  const count = isSure ? open.length : undefined;
  const nameOf = (id: string) =>
    steps.find((step) => step.id === id)?.name ?? words.review;

  const isWaiting = status === "sending" || status === "asking";
  const isUnknown =
    status === "unknown" || status === "stillUnknown" || status === "asking";

  /* Changes */

  function stopLooking() {
    looking.current?.abort();
    looking.current = undefined;
    setStatus((before) => (before === "checking" ? "still" : before));
  }

  /** Some fields change without an event, so this looks at all of them. */
  function look() {
    const { now, skipped: out } = read();
    // It goes on showing what was sent.
    if (isUnknown || status === "sending") return { now, skipped: out };
    const text = toText(now);
    const isNew = known.current !== undefined && known.current !== text;
    known.current = text;
    if (isNew) {
      isUnsaved.current = true;
      stopLooking();
      setPassed((all) => all.filter((id) => id !== current));
      setKeeping("no");
      setProblem(undefined);
      setAnswers(now);
      setSkipped(out);
    }
    return { now, skipped: out };
  }

  const start = useEffectEvent(() => {
    const { now, skipped: out } = read();
    known.current = toText(now);
    setAnswers(now);
    setSkipped(out);
  });
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- only the page knows what is in the fields
    start();
    return () => {
      looking.current?.abort();
      keepingNow.current?.abort();
    };
  }, []);

  useEffect(() => {
    function ask(event: BeforeUnloadEvent) {
      if (isUnsaved.current) event.preventDefault();
    }
    addEventListener("beforeunload", ask);
    return () => removeEventListener("beforeunload", ask);
  }, []);

  /* From step to step */

  function show(id: string) {
    flushSync(() => {
      stopLooking();
      const { now, skipped: out } = read();
      setAnswers(now);
      setSkipped(out);
      setCurrent(id);
    });
    onStepChange?.(id);
    getStep(id)?.querySelector<HTMLElement>("[data-question]")?.focus();
  }

  /** The browser's own Back button goes one step back, and not away. */
  function goTo(id: string) {
    if (id === current) return;
    history.pushState(
      { ...history.state, [formId]: { step: id, from: current } },
      "",
    );
    show(id);
  }

  const onPopState = useEffectEvent((event: PopStateEvent) => {
    // Until there is an answer, nobody gets back to what was sent.
    if (status === "done" || isWaiting || isUnknown) return;
    const wanted: string = event.state?.[formId]?.step ?? first;
    look();
    const reach = getOpen(read().skipped);
    const limit = reach.find((id) => !passed.includes(id)) ?? review;
    const to = Math.min(
      Math.max(reach.indexOf(wanted), 0),
      reach.indexOf(limit),
    );
    if (reach[to] !== current) show(reach[to]);
  });
  useEffect(() => {
    const go = (event: PopStateEvent) => onPopState(event);
    addEventListener("popstate", go);
    return () => removeEventListener("popstate", go);
  }, []);

  function goBack() {
    look();
    isChanging.current = false;
    const before = open[at - 1];
    if (history.state?.[formId]?.from === before) history.back();
    else goTo(before);
  }

  function pick(id: string) {
    look();
    isChanging.current = false;
    goTo(id);
  }

  /* Checking */

  /** Shows what is wrong, and puts the focus on the first field of it. */
  function complain(wrong: StepErrors, id: string) {
    const box = getStep(id);
    const own = Object.keys(wrong).filter((name) => findField(box, name));
    const boxes = getOpen(read().skipped).map(getStep);
    const rest = Object.entries(wrong)
      .filter(([name]) => !boxes.some((each) => findField(each, name)))
      .map(([, text]) => text);
    flushSync(() => {
      setErrors((before) => ({ ...before, ...wrong }));
      setProblem(rest.join(" ") || undefined);
    });
    const fields = own
      .map((name) => findField(box, name)!)
      .sort((a, b) =>
        a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
          ? -1
          : 1,
      );
    // The field with the name may be a hidden one, next to what people use.
    const target = fields[0]?.checkVisibility()
      ? fields[0]
      : box?.querySelector<HTMLElement>("[aria-invalid=true]");
    target?.focus();
  }

  async function goOn() {
    const step = steps.find(({ id }) => id === current);
    // Both know at once. A second press comes before the next render.
    const { now, skipped: out } = look();
    if (!step || looking.current || isUnknown) return;
    const controller = new AbortController();
    looking.current = controller;
    const names = getNames(getStep(step.id));
    setErrors((before) =>
      Object.fromEntries(
        Object.entries(before).filter(([name]) => !names.has(name)),
      ),
    );
    setProblem(undefined);

    let wrong: StepErrors = getOwnErrors(getStep(step.id));
    try {
      const looked = step.check?.(now, controller.signal);
      if (looked instanceof Promise) setStatus("checking");
      wrong = { ...wrong, ...(await looked) };
    } catch {
      if (controller.signal.aborted) return;
      looking.current = undefined;
      setStatus("still");
      setProblem(words.checkFailed);
      return;
    }
    // Somebody went back or changed an answer in the meantime.
    if (controller.signal.aborted) return;
    looking.current = undefined;
    setStatus("still");
    if (Object.keys(wrong).length > 0) {
      complain(wrong, step.id);
      return;
    }
    const nowPassed = [...new Set([...passed, step.id])];
    setPassed(nowPassed);
    keep(now, step.id);
    const reach = getOpen(out);
    const to = isChanging.current
      ? (reach.find((id) => !nowPassed.includes(id)) ?? review)
      : reach[reach.indexOf(step.id) + 1];
    if (to === review) isChanging.current = false;
    goTo(to);
  }

  async function keep(now: FormData, step: string) {
    if (!onKeep) return;
    keepingNow.current?.abort();
    const controller = new AbortController();
    keepingNow.current = controller;
    setKeeping("busy");
    const text = known.current;
    try {
      await onKeep(now, { step, signal: controller.signal });
      // Changed since, the answers here aren't the ones that were kept.
      if (controller.signal.aborted || known.current !== text) return;
      isUnsaved.current = false;
      setKeeping("kept");
    } catch {
      if (!controller.signal.aborted) setKeeping("failed");
    }
  }

  /* Sending */

  /** The first open step with something wrong in it. It throws if nobody could look. */
  async function findWrong(
    now: FormData,
    open: readonly string[],
    signal: AbortSignal,
  ) {
    const looked = steps
      .filter(({ id }) => open.includes(id))
      .map(({ id, check }) => ({
        id,
        own: getOwnErrors(getStep(id)),
        more: check?.(now, signal),
      }));
    if (looked.some(({ more }) => more instanceof Promise)) {
      setStatus("checking");
    }
    const all = await Promise.all(
      looked.map(async ({ id, own, more }) => ({
        id,
        wrong: { ...own, ...(await more) },
      })),
    );
    return all.filter(({ wrong }) => Object.keys(wrong).length > 0);
  }

  async function send() {
    // The refs know at once. A second press comes before the next render.
    if (sending.current || looking.current || isUnknown) return;
    const { now, skipped: out } = look();
    const reach = getOpen(out);
    const missing = reach.find((id) => id !== review && !passed.includes(id));
    if (missing) {
      goTo(missing);
      return;
    }
    // Some were passed before a reload, and others may have changed since.
    const controller = new AbortController();
    looking.current = controller;
    setProblem(undefined);
    let bad: Awaited<ReturnType<typeof findWrong>>;
    try {
      bad = await findWrong(now, reach, controller.signal);
    } catch {
      if (controller.signal.aborted) return;
      looking.current = undefined;
      setStatus("still");
      setProblem(words.checkFailed);
      return;
    }
    if (controller.signal.aborted) return;
    looking.current = undefined;
    if (bad.length > 0) {
      setStatus("still");
      openWrong(bad.map(({ id }) => id));
      complain(Object.assign({}, ...bad.map(({ wrong }) => wrong)), bad[0].id);
      return;
    }
    const text = toText(now);
    const last = lastSent.current;
    const id = last?.text === text ? last.id : makeId();
    lastSent.current = { id, text, answers: now };
    handOver(id, now);
  }

  /** A new try has the answers of the first one, whatever the fields say now. */
  function sendAgain() {
    const { id, answers: before } = lastSent.current ?? {};
    if (!sending.current && id && before) handOver(id, before);
  }

  async function handOver(id: string, now: FormData) {
    const controller = new AbortController();
    sending.current = controller;
    setStatus("sending");
    setProblem(undefined);
    try {
      const refusal = await onSend(now, { id, signal: controller.signal });
      if (refusal) refuse(refusal);
      else finish(now);
    } catch {
      setStatus("unknown");
    } finally {
      sending.current = undefined;
    }
  }

  /** Goes to the first of them. None of them can be jumped over then. */
  function openWrong(wrong: readonly string[]) {
    setPassed((all) => all.filter((id) => !wrong.includes(id)));
    isChanging.current = true;
    if (wrong[0] !== current) goTo(wrong[0]);
  }

  function finish(now: FormData) {
    isUnsaved.current = false;
    keepingNow.current?.abort();
    flushSync(() => {
      setAnswers(now);
      setStatus("done");
    });
    doneBox.current?.focus();
  }

  function refuse({ errors: wrong = {}, problem: why }: StepRefusal) {
    setStatus("still");
    // Only an open one can show it. A skipped one may have the same field.
    const bad = getOpen(read().skipped).filter((id) =>
      Object.keys(wrong).some((name) => findField(getStep(id), name)),
    );
    const step = bad.at(0);
    if (step) openWrong(bad);
    complain(wrong, step ?? review);
    if (why || !step) {
      setProblem(
        [why, ...(step ? [] : Object.values(wrong))]
          .filter(Boolean)
          .join(" ") || words.notSent,
      );
    }
  }

  async function ask() {
    const sent = lastSent.current;
    if (!sent || !onCheck || status === "asking") return;
    setStatus("asking");
    try {
      if ((await onCheck(sent.id)) === "sent")
        finish(sent.answers ?? read().now);
      else {
        setStatus("still");
        setProblem(words.notSent);
      }
    } catch {
      setStatus("stillUnknown");
    }
  }

  if (status === "done") {
    return (
      <div
        ref={doneBox}
        tabIndex={-1}
        className={cn(
          "w-full min-w-0 text-base text-foreground focus:outline-hidden",
          className,
        )}
      >
        {typeof done === "function" ? done(answers ?? new FormData()) : done}
      </div>
    );
  }

  const lastLabel =
    typeof submitLabel === "string"
      ? submitLabel
      : answers
        ? submitLabel(answers)
        : words.send;
  const checkingText =
    steps.find(({ id }) => id === current)?.checkingText ?? words.checking;
  const stepText = words.step(at + 1, count);

  const list = (
    <ol className="flex flex-col gap-1">
      {open.map((id, index) => {
        const canGo =
          index <= open.indexOf(firstOpen) && !isWaiting && !isUnknown;
        return (
          <li key={id}>
            {id === current ? (
              <span
                aria-current="step"
                className="block py-1.5 font-semibold wrap-anywhere"
              >
                {nameOf(id)}
              </span>
            ) : canGo ? (
              <button
                type="button"
                onClick={() => pick(id)}
                className="cursor-pointer touch-manipulation rounded-sm py-1.5 text-start wrap-anywhere underline decoration-1 underline-offset-4 [-webkit-tap-highlight-color:transparent] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:py-2.5"
              >
                {nameOf(id)}
              </button>
            ) : (
              <span className="block py-1.5 wrap-anywhere text-muted-foreground">
                {nameOf(id)}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );

  return (
    <form
      aria-labelledby={titleId}
      {...props}
      ref={form}
      action={action}
      method="post"
      noValidate={ready}
      onSubmit={(event) => {
        event.preventDefault();
        if (isLast) send();
        else goOn();
      }}
      onChange={(event) => {
        onChange?.(event);
        const { name } = event.target as unknown as HTMLInputElement;
        if (name && errors[name]) setErrors((all) => withoutOne(all, name));
        look();
      }}
      onBlur={(event) => {
        onBlur?.(event);
        look();
      }}
      className={cn(
        "@container w-full min-w-0 text-base text-foreground",
        className,
      )}
    >
      <Title
        id={titleId}
        className="text-2xl/tight font-semibold text-balance wrap-anywhere"
      >
        {title}
      </Title>
      <div className="mt-6 grid gap-y-6 @3xl:grid-cols-12 @3xl:gap-x-6">
        <div className="noscript:hidden @3xl:col-span-3">
          <nav aria-label={words.steps} className="hidden @3xl:block">
            <p className="mb-2 text-sm/6 text-muted-foreground tabular-nums">
              {stepText}
            </p>
            {list}
          </nav>
          <details
            key={current}
            className="group border-b border-border pb-2 @3xl:hidden"
          >
            <summary className="flex min-h-11 cursor-pointer touch-manipulation list-none items-center justify-between gap-3 rounded-sm text-sm/6 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
              <span className="tabular-nums">{stepText}</span>
              <svg
                aria-hidden
                viewBox="0 0 16 16"
                className="size-4 shrink-0 group-open:-scale-y-100"
              >
                <path
                  d="m3.5 6 4.5 4.5L12.5 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </summary>
            {list}
          </details>
        </div>
        <div className="max-w-140 min-w-0 @3xl:col-span-6 @3xl:col-start-5">
          {at > 0 && (
            <button
              type="button"
              disabled={isWaiting || isUnknown}
              onClick={goBack}
              className="mb-4 cursor-pointer touch-manipulation rounded-sm py-1 text-sm/6 font-semibold underline decoration-1 underline-offset-4 select-none [-webkit-tap-highlight-color:transparent] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 noscript:hidden pointer-coarse:py-2.5"
            >
              {words.back}
            </button>
          )}
          {/* All of them stay on the page, so that nothing in them is lost.
              Without scripts they are one long form. */}
          {steps.map((step) => (
            <div
              key={step.id}
              data-step={step.id}
              className={cn(
                "noscript:mb-10",
                step.id !== current && "hidden noscript:block",
              )}
            >
              <Question
                data-question
                tabIndex={-1}
                className="text-xl/snug font-semibold text-balance wrap-anywhere focus:outline-hidden"
              >
                <span className="sr-only noscript:hidden">{stepText}, </span>
                {step.heading}
              </Question>
              <div className="mt-5 flex flex-col gap-5">
                {step.content(errors)}
              </div>
            </div>
          ))}
          <div
            data-step={review}
            className={cn(!isLast && "hidden", "noscript:hidden")}
          >
            <Question
              data-question
              tabIndex={-1}
              className="text-xl/snug font-semibold text-balance wrap-anywhere focus:outline-hidden"
            >
              <span className="sr-only">{stepText}, </span>
              {reviewHeading ?? words.review}
            </Question>
            {isLast && answers && (
              <ul className="mt-4 divide-y divide-border border-y border-border">
                {steps
                  .filter(({ id }) => open.includes(id))
                  .map((step) => (
                    <li
                      key={step.id}
                      className="flex items-start justify-between gap-4 py-4"
                    >
                      <dl className="flex min-w-0 flex-col gap-3">
                        {step.summary(answers).map(({ label, value }) => (
                          <div key={label}>
                            <dt className="text-sm/6 text-muted-foreground">
                              {label}
                            </dt>
                            <dd className="text-pretty whitespace-pre-line wrap-anywhere">
                              {value === "" || value == null
                                ? words.notGiven
                                : value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                      <button
                        type="button"
                        aria-label={words.changeStep(step.name)}
                        disabled={isWaiting || isUnknown}
                        onClick={() => {
                          isChanging.current = true;
                          goTo(step.id);
                        }}
                        className="shrink-0 cursor-pointer touch-manipulation rounded-sm text-sm/6 font-semibold underline decoration-1 underline-offset-4 select-none [-webkit-tap-highlight-color:transparent] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 pointer-coarse:-my-2.5 pointer-coarse:py-2.5"
                      >
                        {words.change}
                      </button>
                    </li>
                  ))}
              </ul>
            )}
          </div>
          <div className="mt-6 flex flex-col gap-4">
            {problem && (
              <Alert tone="danger" title={words.problem}>
                {problem}
              </Alert>
            )}
            {isUnknown ? (
              <Alert
                tone="warning"
                title={words.unknown}
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    loading={status === "asking"}
                    loadingLabel={words.askingAgain}
                    onClick={() => (onCheck ? ask() : sendAgain())}
                  >
                    {onCheck ? words.check : words.again}
                  </Button>
                }
              >
                {status === "stillUnknown" && words.stillUnknown}
              </Alert>
            ) : (
              <Button
                type="submit"
                size="lg"
                loading={status === "checking" || status === "sending"}
                loadingLabel={
                  status === "sending" ? words.sending : checkingText
                }
                className="w-full noscript:hidden @md:w-auto @md:self-start"
              >
                {isLast ? lastLabel : words.next}
              </Button>
            )}
            {/* Says what it does. "Continue" would be wrong there. */}
            <Button
              type="submit"
              size="lg"
              className="hidden w-full noscript:inline-flex"
            >
              {typeof submitLabel === "string" ? submitLabel : words.send}
            </Button>
            <p
              role="status"
              className="text-sm/6 text-pretty text-muted-foreground empty:hidden"
            >
              {status === "checking"
                ? checkingText
                : keeping === "busy"
                  ? words.keeping
                  : keeping === "kept"
                    ? words.kept
                    : keeping === "failed" && words.notKept}
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const getFields = (box: Element | null | undefined) => [
  ...(box?.querySelectorAll<Field>(
    "input[name], select[name], textarea[name]",
  ) ?? []),
];
const getNames = (box: Element | null | undefined) =>
  new Set(getFields(box).map(({ name }) => name));

/** The form's answers, but for those in these steps. */
function readWithout(
  form: HTMLFormElement | null,
  boxes: readonly (Element | null | undefined)[],
) {
  const off = [...(form?.elements ?? [])].filter(
    (field): field is Field =>
      "disabled" in field &&
      !field.disabled &&
      boxes.some((box) => box?.contains(field)),
  );
  off.forEach((field) => (field.disabled = true));
  const answers = new FormData(form ?? undefined);
  off.forEach((field) => (field.disabled = false));
  return answers;
}

function findField(box: Element | null | undefined, name: string) {
  const fields = getFields(box).filter((field) => field.name === name);
  return fields.find((field) => field.checkVisibility()) ?? fields[0];
}

/** What the browser finds by itself, in its own words. */
function getOwnErrors(box: Element | null | undefined) {
  const errors: StepErrors = {};
  for (const field of getFields(box)) {
    if (field.willValidate && !field.validity.valid) {
      errors[field.name] ??= field.validationMessage;
    }
  }
  return errors;
}
