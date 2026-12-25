"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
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

export function ContactSimple({
  title,
  headingLevel = 2,
  topics,
  defaultTopic,
  image,
  onSend,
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
  const cameBack = useRef(false);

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
              className="mt-6 transition-opacity duration-(--duration) ease-(--ease) motion-reduce:transition-none md:mt-8 starting:opacity-0"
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
              noValidate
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
                onValueChange={([value]) => pick(value)}
              />
              {topic.fields.map((field) => {
                const { name, label, type = "text", hint, required } = field;
                const shared = {
                  name,
                  label,
                  hint,
                  error: errors[name],
                  "aria-required": Boolean(required) || undefined,
                };
                if (type === "photo") {
                  return (
                    <FileUpload
                      key={name}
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
                  );
                }
                const text = {
                  ...shared,
                  value: values[name] ?? "",
                  autoComplete: field.autoComplete,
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
              })}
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
                  className="w-full px-4 md:w-auto md:px-6"
                >
                  {topic.submitLabel}
                </Button>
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
