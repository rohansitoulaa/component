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
import { ChoiceChips } from "@/library/choice-chips/choice-chips";
import { FileUpload } from "@/library/file-upload/file-upload";
import { TextArea } from "@/library/text-area/text-area";
import { TextField } from "@/library/text-field/text-field";

export type ContactSimpleField = {
  /** The key it is sent under. Topics that share a name share what was typed. */
  name: string;
  label: string;
  /** One line, several lines, an email address or a photo. */
  type?: "text" | "area" | "email" | "photo";
  /** What to say when it's left empty. Without it the field can stay empty. */
  required?: string;
  hint?: ReactNode;
  /** The keyboard a phone shows. */
  inputMode?: "text" | "numeric" | "tel";
  autoComplete?: string;
};

export type ContactSimpleTopic = {
  value: string;
  /** What happened, as people would say it. */
  label: string;
  fields: readonly ContactSimpleField[];
  /** What the button does for this topic, in 20 characters or fewer. It never wraps. */
  submitLabel: string;
  /** What happens next. Takes the place of the section's `sentText`. */
  sentText?: ReactNode;
};

export type ContactSimpleMessage = {
  topic: string;
  /** What was typed, by field name. Only the fields of this topic. */
  values: Record<string, string>;
  /** The photo, by field name. */
  files: Record<string, File>;
};

export interface ContactSimpleProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  /** The heading, as a question the topics answer. */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2 | 3;
  /** What can have happened, the likeliest first. Each has its own fields and button. */
  topics: readonly ContactSimpleTopic[];
  /** The topic picked at the start. The first one, unless you say so. */
  defaultTopic?: string;
  /** A photo beside the form, such as an `<img>`. It is cropped to fit. */
  image?: ReactNode;
  /** Sends the message. The button waits for the promise. When it fails, everything typed stays. */
  onSend: (message: ContactSimpleMessage) => void | Promise<unknown>;
  /** The address the form posts to. A server action can't be passed here. It gets `topic` and the fields by their names, so it also works before the scripts load or without them. Without `action`, the button waits for the scripts. */
  action?: string;
  /** Where scripts are off and there is no `action`: how else to reach you, such as an address to write to. */
  noScript?: ReactNode;
  /** The button before the scripts load or without them, when it is one button for every topic. */
  plainSubmitLabel?: string;
  /** Shown in the form's place once it's sent. */
  sentTitle?: ReactNode;
  sentText?: ReactNode;
  /** Shown over the button when it didn't send. */
  failedText?: ReactNode;
  /** Brings an empty form back. */
  againLabel?: string;
  /** What screen readers hear while it sends. */
  sendingLabel?: string;
  /** What to say about an email address that can't be right. */
  emailText?: string;
  /** The largest photo, in bytes. */
  maxPhotoSize?: number;
}

const subscribeToNothing = () => () => {};

export function ContactSimple({
  title,
  headingLevel = 2,
  topics,
  defaultTopic,
  image,
  onSend,
  action,
  noScript,
  plainSubmitLabel = "Send",
  sentTitle = "Got it.",
  sentText,
  failedText = "It didn’t send. Your text is still here. Try again.",
  againLabel = "Write another",
  sendingLabel = "Sending",
  emailText = "That email doesn’t look finished. It needs an @ and an ending, such as .com.",
  maxPhotoSize = 10_000_000,
  className,
  ...props
}: ContactSimpleProps) {
  const Heading = `h${headingLevel}` as const;
  const id = useId();
  const [picked, setPicked] = useState(defaultTopic);
  const topic = topics.find(({ value }) => value === picked) ?? topics[0];
  const [values, setValues] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, File>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"open" | "sending" | "failed">("open");
  /** What was sent, and how tall the form was. */
  const [sent, setSent] = useState<{ text: ReactNode; height: number }>();
  const form = useRef<HTMLFormElement>(null);
  const thanks = useRef<HTMLParagraphElement>(null);
  const group = useRef<HTMLFieldSetElement>(null);
  const isSending = useRef(false);
  const hadFocus = useRef(false);
  const cameBack = useRef(false);
  /** False in the server's HTML, and until the scripts have taken over. */
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  // Nothing can swap the fields until the scripts are here, so all of them are.
  const others = topics
    .flatMap(({ fields }) => fields)
    .filter(
      ({ name }, index, all) =>
        all.findIndex((field) => field.name === name) === index &&
        !topic.fields.some((field) => field.name === name),
    );
  const isPlain = Boolean(action) && !ready && topics.length > 1;

  // What was typed before the scripts came is in the fields, but not here.
  const readFields = useEffectEvent(() => {
    if (!form.current) return;
    const early = new FormData(form.current);
    const chosen = early.get("topic");
    if (typeof chosen === "string" && chosen !== topic.value) setPicked(chosen);
    // Every topic's, as the one picked early isn't the one drawn here.
    const typed = [...topic.fields, ...others].flatMap(({ name }) => {
      const value = early.get(name);
      return typeof value === "string" && value ? [[name, value]] : [];
    });
    if (typed.length > 0) setValues(Object.fromEntries(typed));
    hadFocus.current = form.current.contains(document.activeElement);
  });
  useLayoutEffect(() => readFields(), []);
  useEffect(() => {
    if (!ready) return;
    form.current
      ?.querySelectorAll<HTMLInputElement>("[type=file]")
      .forEach((file) => {
        if (file.files?.length) {
          file.dispatchEvent(new Event("change", { bubbles: true }));
        }
      });
    // The field that had focus belonged to another topic and is gone.
    if (hadFocus.current && !form.current?.contains(document.activeElement)) {
      group.current?.querySelector<HTMLElement>("input:checked")?.focus();
    }
  }, [ready]);

  // The button that had focus is gone, so focus goes to what took its place.
  useEffect(() => {
    if (sent) {
      cameBack.current = true;
      thanks.current?.focus();
    } else if (cameBack.current) {
      cameBack.current = false;
      group.current?.querySelector<HTMLElement>("input:checked")?.focus();
    }
  }, [sent]);

  function pick(value: string) {
    setPicked(value);
    setErrors({});
    setStatus((before) => (before === "failed" ? "open" : before));
    const next = topics.find((entry) => entry.value === value);
    // A photo leaves with its field. Typed text waits for the reader's return.
    setFiles((before) =>
      Object.fromEntries(
        Object.entries(before).filter(([name]) =>
          next?.fields.some((field) => field.name === name),
        ),
      ),
    );
  }

  function change(name: string, value: string) {
    setValues((before) => ({ ...before, [name]: value }));
    clearError(name);
  }

  function clearError(name: string) {
    setErrors((before) => without(before, name));
  }

  function check() {
    const found: Record<string, string> = {};
    for (const { name, type, required } of topic.fields) {
      const value = values[name]?.trim() ?? "";
      if (required && (type === "photo" ? !files[name] : !value)) {
        found[name] = required;
      } else if (type === "email" && value && !isEmail(value)) {
        found[name] = emailText;
      }
    }
    return found;
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    if (isSending.current) return;

    const found = check();
    setErrors(found);
    const wrong = topic.fields.find(({ name }) => found[name]);
    if (wrong) {
      setStatus("open");
      form.current
        ?.querySelector<HTMLElement>(`[name="${CSS.escape(wrong.name)}"]`)
        ?.focus();
      return;
    }

    isSending.current = true;
    setStatus("sending");
    const names = topic.fields.map(({ name }) => name);
    const keep = <T,>(all: Record<string, T>) =>
      Object.fromEntries(
        Object.entries(all).filter(([name]) => names.includes(name)),
      );
    try {
      await onSend({
        topic: topic.value,
        values: keep(values),
        files: keep(files),
      });
      setSent({
        text: topic.sentText ?? sentText,
        height: form.current?.offsetHeight ?? 0,
      });
      setValues({});
      setFiles({});
      setStatus("open");
    } catch {
      setStatus("failed");
    } finally {
      isSending.current = false;
    }
  }

  function getField(field: ContactSimpleField) {
    const { name, label, type = "text", hint, required } = field;
    const shared = {
      name,
      label,
      hint,
      error: errors[name],
      "aria-required": Boolean(required) || undefined,
      // The browser asks for it until the scripts can. With several topics,
      // only for what every one of them needs.
      required:
        !ready &&
        topics.every(({ fields }) =>
          fields.some((each) => each.name === name && each.required),
        ),
      // The star would go again once the scripts are here.
      requiredMark: false,
    };
    if (type === "photo") {
      return (
        <div key={name} inert={status === "sending"}>
          <FileUpload
            {...shared}
            multiple={false}
            accept="image/*"
            maxSize={maxPhotoSize}
            onFilesChange={([first]) => {
              clearError(name);
              setFiles((before) =>
                first
                  ? { ...before, [name]: first.file }
                  : without(before, name),
              );
            }}
            // Like the other fields, only the border says it has focus.
            className="[&>div]:has-[input:focus-visible]:border-solid [&>div]:has-[input:focus-visible]:border-foreground [&>div]:has-[input:focus-visible]:outline-hidden"
          />
        </div>
      );
    }
    const text = {
      ...shared,
      value: values[name] ?? "",
      autoComplete: field.autoComplete,
      // What is typed now would not be in the message.
      readOnly: status === "sending",
    };
    return type === "area" ? (
      <TextArea
        key={name}
        {...text}
        onChange={(event) => change(name, event.target.value)}
      />
    ) : (
      <TextField
        key={name}
        {...text}
        type={type}
        inputMode={field.inputMode}
        onChange={(event) => change(name, event.target.value)}
      />
    );
  }

  return (
    <section
      {...props}
      className={cn(
        "bg-background px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        className,
      )}
    >
      <div className="mx-auto grid w-full max-w-7xl items-start gap-x-6 gap-y-8 md:grid-cols-12 xl:gap-x-8">
        <div
          className={cn(
            "min-w-0",
            image ? "md:col-span-7 lg:col-span-6" : "md:col-span-8",
          )}
        >
          <Heading
            id={`${id}-title`}
            className="text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl"
          >
            {title}
          </Heading>
          {sent ? (
            <div
              style={{ minHeight: sent.height }}
              className="mt-6 transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150 md:mt-8 starting:opacity-0"
            >
              <p
                ref={thanks}
                tabIndex={-1}
                className="scroll-mt-24 text-2xl font-semibold text-balance wrap-anywhere outline-none"
              >
                {sentTitle}
              </p>
              {sent.text && (
                <p className="mt-3 max-w-md text-lg text-pretty wrap-anywhere">
                  {sent.text}
                </p>
              )}
              <Button
                variant="secondary"
                className="mt-6"
                onClick={() => setSent(undefined)}
              >
                {againLabel}
              </Button>
            </div>
          ) : (
            <form
              ref={form}
              // The browser checks it until the scripts can.
              noValidate={ready}
              method="post"
              action={action}
              // Photos only travel this way.
              encType="multipart/form-data"
              aria-labelledby={`${id}-title`}
              onSubmit={send}
              className="mt-6 flex flex-col gap-6 md:mt-8"
            >
              <ChoiceChips
                ref={group}
                aria-labelledby={`${id}-title`}
                name="topic"
                options={topics}
                value={[topic.value]}
                onValueChange={([value]) => {
                  if (status !== "sending") pick(value);
                }}
                // Until the scripts are here the chosen chip follows the browser.
                className={
                  ready
                    ? undefined
                    : "[&_label:has(:checked)_path]:[stroke-dashoffset:0]! [&_label:has(:checked)>.choice-chips-fill]:opacity-100! [&_label:has(:checked)>.choice-chips-fill]:[--choice-chips-spread:1]! [&_label:not(:has(:checked))>.choice-chips-fill]:opacity-0! [&_label:not(:has(:checked))>.choice-chips-fill]:[--choice-chips-spread:0]! [&_label:has(:checked)_span:not([aria-hidden])]:translate-x-2.5! [&_label:not(:has(:checked))_span:not([aria-hidden])]:translate-x-0!"
                }
              />
              {(isPlain ? [...topic.fields, ...others] : topic.fields).map(
                getField,
              )}
              <div>
                <p
                  role="alert"
                  className="text-base text-pretty text-destructive not-empty:mb-4"
                >
                  {status === "failed" && failedText}
                </p>
                <Button
                  type="submit"
                  size="lg"
                  loading={status === "sending"}
                  loadingLabel={sendingLabel}
                  // Without an `action` a press would only reload the page. The wait
                  // until the scripts are here is short, and it doesn't show.
                  disabled={!ready && !action}
                  className="w-full px-4 disabled:cursor-pointer disabled:opacity-100 md:w-auto md:px-6"
                >
                  {isPlain ? plainSubmitLabel : topic.submitLabel}
                </Button>
                {!action && noScript && (
                  <noscript>
                    <div className="mt-4 text-base text-pretty wrap-anywhere">
                      {noScript}
                    </div>
                  </noscript>
                )}
              </div>
            </form>
          )}
        </div>
        {image && (
          <div className="relative order-first aspect-4/3 min-w-0 overflow-hidden rounded-xl bg-muted md:order-none md:col-span-5 md:aspect-4/5 lg:col-start-8 [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover">
            {image}
          </div>
        )}
      </div>
    </section>
  );
}

function without<T>(all: Record<string, T>, name: string) {
  return Object.fromEntries(
    Object.entries(all).filter(([key]) => key !== name),
  );
}

function isEmail(text: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text);
}
