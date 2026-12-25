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
import { CopyButton } from "@/library/copy-button/copy-button";
import { FileUpload } from "@/library/file-upload/file-upload";
import { Select } from "@/library/select/select";
import { TextField } from "@/library/text-field/text-field";

export type ContactMapPlace = {
  name: string;
  /** Where it is on the map, across and down, in percent. */
  x: number;
  y: number;
  /** The way there from the yard, as an SVG path on a map of 400 by 300. */
  road?: string;
  /** What to know about going there. */
  line: ReactNode;
};

export type ContactMapMessage = {
  /** Nothing when the town isn't on the list. */
  town: string | null;
  phone: string;
  photo?: File;
};

const english = {
  town: "Town",
  townPlaceholder: "Pick your town",
  elsewhere: "Somewhere else",
  elsewhereLine: "Ring us anyway. We’ve driven further for less." as ReactNode,
  noTown: "Pick it here or on the map." as ReactNode,
  needsTown: "Tell us which town.",
  phone: "Your number",
  needsPhone: "Josie needs a number to ring.",
  photo: "A photo of the ceiling, if you have one",
  send: "Ask Josie to call",
  sending: "Sending",
  sent: (phone: string) => `Josie will ring ${phone} before 5.`,
  failed: "That didn’t send. Your number is still here, so try again.",
  again: "Send another",
  copy: "Copy the number",
};
export type ContactMapText = typeof english;

export interface ContactMapProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2 | 3;
  /** The towns you go to. They are on the list and on the map. */
  places: readonly ContactMapPlace[];
  /** Where you set out from, in percent across and down. */
  yard: { label: string; x: number; y: number };
  /** The map itself, 4 wide and 3 high: a drawing, a picture or a live map. */
  map: ReactNode;
  /** A town that is picked at the start. */
  defaultTown?: string;
  details: {
    address: ReactNode;
    phone: { label: string; href: string };
    email?: string;
    hours: ReactNode;
  };
  /** Sends it. If the promise fails, everything stays and the button works again. */
  onSend: (message: ContactMapMessage) => Promise<void> | void;
  /** Which side the map is on, on wide screens. */
  mapSide?: "end" | "start";
  /** Draws the road when a town is picked. Otherwise it is just there. */
  drawRoad?: boolean;
  /** The largest photo, in bytes. */
  maxPhotoSize?: number;
  /** Every word that isn't yours yet. */
  text?: Partial<ContactMapText>;
}

const elsewhere = "elsewhere";

export function ContactMap({
  title,
  headingLevel = 2,
  places,
  yard,
  map,
  defaultTown,
  details,
  onSend,
  mapSide = "end",
  drawRoad = true,
  maxPhotoSize = 10_000_000,
  text,
  className,
  ...props
}: ContactMapProps) {
  const Heading = `h${headingLevel}` as const;
  const words = { ...english, ...text };
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const thanks = useRef<HTMLParagraphElement>(null);
  const isSending = useRef(false);
  const [town, setTown] = useState<string | null>(defaultTown ?? null);
  const [phone, setPhone] = useState("");
  const [photo, setPhoto] = useState<File>();
  const [checked, setChecked] = useState(false);
  const [status, setStatus] = useState<"open" | "sending" | "failed">("open");
  const [sent, setSent] = useState<{ phone: string; height: number }>();

  const place = places.find(({ name }) => name === town);
  const line = place
    ? place.line
    : town === elsewhere
      ? words.elsewhereLine
      : words.noTown;
  // Seven digits, however they are written.
  const hasPhone = phone.replace(/\D/g, "").length >= 7;

  useEffect(() => {
    if (sent) thanks.current?.focus();
  }, [sent]);

  function pick(next: string | null) {
    if (isSending.current) return;
    setTown(next);
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    if (isSending.current) return;
    setChecked(true);
    if (!town || !hasPhone) {
      const field = town ? "[name=phone]" : "[role=combobox]";
      form.current?.querySelector<HTMLElement>(field)?.focus();
      return;
    }
    isSending.current = true;
    setStatus("sending");
    try {
      await onSend({ town: place?.name ?? null, phone: phone.trim(), photo });
      setSent({
        phone: phone.trim(),
        height:
          form.current?.querySelector<HTMLElement>("[data-fields]")
            ?.offsetHeight ?? 0,
      });
      setPhone("");
      setPhoto(undefined);
      setChecked(false);
      setStatus("open");
    } catch {
      setStatus("failed");
    } finally {
      isSending.current = false;
    }
  }

  const left = mapSide === "start";
  const fields = cn("min-w-0 lg:col-span-4", left && "lg:col-start-9");

  return (
    <section
      {...props}
      aria-labelledby={`${id}-title`}
      className={cn(
        "bg-background px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        className,
      )}
    >
      <form
        ref={form}
        noValidate
        onSubmit={send}
        className="mx-auto grid w-full max-w-7xl gap-x-6 gap-y-6 lg:grid-cols-12 lg:grid-rows-[auto_1fr] xl:gap-x-8"
      >
        <div className={fields}>
          <Heading
            id={`${id}-title`}
            className="text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl"
          >
            {title}
          </Heading>
          <Select
            label={words.town}
            placeholder={words.townPlaceholder}
            options={[
              ...places.map(({ name }) => ({ value: name, label: name })),
              { value: elsewhere, label: words.elsewhere },
            ]}
            value={town}
            onValueChange={pick}
            error={checked && !town ? words.needsTown : undefined}
            className="mt-8 md:mt-10"
          />
          {/* Room for two lines, so the map stays where it is. */}
          <p role="status" className="mt-3 min-h-14 text-lg text-pretty">
            {line}
          </p>
        </div>

        <div
          className={cn(
            "min-w-0 lg:col-span-7 lg:row-span-2 lg:row-start-1",
            left ? "lg:col-start-1" : "lg:col-start-6",
          )}
        >
          <div className="relative isolate aspect-4/3 overflow-hidden rounded-xl border border-border bg-card [&_img]:size-full [&_img]:object-cover">
            <div className="absolute inset-0">{map}</div>
            <svg
              aria-hidden
              viewBox="0 0 400 300"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none absolute inset-0 size-full"
            >
              {places.map(({ name, road }) => {
                const on = name === town;
                return (
                  road && (
                    <path
                      key={name}
                      d={road}
                      pathLength={1}
                      strokeDasharray="1 2"
                      strokeWidth="5"
                      className={cn(
                        "stroke-primary",
                        drawRoad &&
                          "transition-[stroke-dashoffset,opacity] motion-reduce:transition-none",
                        // The town that was picked before goes back faster.
                        on
                          ? "opacity-100 duration-[900ms,0ms] ease-[cubic-bezier(0.45,0,0.25,1)] [stroke-dashoffset:0]"
                          : "opacity-0 delay-[0ms,200ms] duration-[250ms,0ms] [stroke-dashoffset:1]",
                      )}
                    />
                  )
                );
              })}
            </svg>
            <p
              // It hangs under the point, so a town can stand there too.
              style={{ left: `${yard.x}%`, top: `${yard.y}%` }}
              className="pointer-events-none absolute flex -translate-x-1/2 flex-col items-center text-sm font-semibold whitespace-nowrap md:text-base"
            >
              <span aria-hidden className="h-3 w-0.5 bg-foreground" />
              <span className="rounded-md bg-foreground px-1.5 text-background">
                {yard.label}
              </span>
            </p>
            {places.map(({ name, x, y }) => {
              const on = name === town;
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pick(name)}
                  style={{ left: `${x}%`, top: `${y}%` }}
                  // The dot is the place, and the name stands over it.
                  className="group absolute flex min-h-11 min-w-11 cursor-pointer touch-manipulation flex-col-reverse items-center rounded-lg px-1 [translate:-50%_calc(-100%+0.5rem)] text-sm font-medium whitespace-nowrap outline-none md:text-base"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "size-4 rounded-full border-3 transition-colors duration-(--duration) ease-(--ease) group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ring motion-reduce:transition-none",
                      on
                        ? "border-primary bg-primary"
                        : "border-foreground bg-card group-hover:border-primary",
                    )}
                  />
                  <span
                    className={cn(
                      "mb-0.5 rounded-md px-1.5 transition-colors duration-(--duration) ease-(--ease) motion-reduce:transition-none",
                      on
                        ? "bg-primary text-primary-foreground"
                        : "bg-card/85 text-card-foreground group-hover:text-primary",
                    )}
                  >
                    {name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={fields}>
          {sent ? (
            <div
              style={{ minHeight: sent.height }}
              className="transition-opacity duration-(--duration) ease-(--ease) motion-reduce:transition-none starting:opacity-0"
            >
              <p
                ref={thanks}
                tabIndex={-1}
                className="scroll-my-24 text-2xl font-semibold text-balance wrap-anywhere tabular-nums outline-none"
              >
                {/* A number never breaks in the middle. */}
                {words.sent(
                  sent.phone
                    .replace(/ /g, "\u00a0")
                    .replace(/-/g, "\u2060-\u2060"),
                )}
              </p>
              <Button
                type="button"
                variant="secondary"
                className="mt-6"
                onClick={() => {
                  setSent(undefined);
                  requestAnimationFrame(() =>
                    form.current
                      ?.querySelector<HTMLElement>("[name=phone]")
                      ?.focus(),
                  );
                }}
              >
                {words.again}
              </Button>
            </div>
          ) : (
            <div data-fields className="flex flex-col gap-6">
              <TextField
                name="phone"
                type="tel"
                label={words.phone}
                autoComplete="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                error={checked && !hasPhone ? words.needsPhone : undefined}
              />
              <FileUpload
                label={words.photo}
                multiple={false}
                accept="image/*"
                maxSize={maxPhotoSize}
                onFilesChange={([first]) => setPhoto(first?.file)}
                // Like the other fields, only the border says it has focus.
                className="[&>div]:has-[input:focus-visible]:border-solid [&>div]:has-[input:focus-visible]:border-foreground [&>div]:has-[input:focus-visible]:outline-hidden"
              />
              <div>
                <p
                  role="alert"
                  className="text-base text-pretty text-destructive not-empty:mb-4"
                >
                  {status === "failed" && words.failed}
                </p>
                <Button
                  type="submit"
                  size="lg"
                  loading={status === "sending"}
                  loadingLabel={words.sending}
                  className="w-full px-4 md:w-auto md:px-6"
                >
                  {words.send}
                </Button>
              </div>
            </div>
          )}
        </div>

        <address
          className={cn(
            "grid gap-6 pt-2 text-base not-italic sm:grid-cols-3 lg:col-span-7",
            left ? "lg:col-start-1" : "lg:col-start-6",
          )}
        >
          <div className="min-w-0 text-pretty wrap-anywhere">
            {details.address}
          </div>
          <div className="-my-2.5 min-w-0">
            <div className="flex items-center gap-1">
              <a
                href={details.phone.href}
                className="rounded-sm py-2.5 font-semibold whitespace-nowrap tabular-nums underline decoration-1 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {details.phone.label}
              </a>
              <CopyButton
                value={details.phone.label}
                variant="ghost"
                title={words.copy}
                className="size-11 px-0 [&>span:last-child]:sr-only"
              >
                {words.copy}
              </CopyButton>
            </div>
            {details.email && (
              <a
                href={`mailto:${details.email}`}
                className="inline-block rounded-sm py-2.5 underline decoration-1 underline-offset-4 wrap-anywhere focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {details.email}
              </a>
            )}
          </div>
          <div className="min-w-0 text-pretty wrap-anywhere">
            {details.hours}
          </div>
        </address>
      </form>
    </section>
  );
}
