"use client";

import {
  useEffect,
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
import { CopyButton } from "@/library/copy-button/copy-button";
import { FileUpload } from "@/library/file-upload/file-upload";
import { Select } from "@/library/select/select";
import { TextField } from "@/library/text-field/text-field";

export type ContactMapPlace = {
  name: string;
  /** Where it is on the map, across and down, in percent. */
  x?: number;
  y?: number;
  /** The way there from the yard, as an SVG path on a map of 400 by 300. */
  road?: string;
  /** What to know about going there. */
  line?: ReactNode;
};

export type ContactMapMessage = {
  /** Nothing when the town isn't on the list. */
  town: string | null;
  name: string;
  phone: string;
  photo?: File;
  /** What `about` said. */
  about?: string;
  /** What stands in the hidden field of `trap`. Send nothing then, and let the promise fail: it can be a person whose browser filled it in, and they need the number. */
  trapped?: string;
};

const english = {
  about: (what: string) => `About: ${what}`,
  town: "Town",
  townPlaceholder: "Pick your town",
  elsewhere: "Somewhere else",
  elsewhereLine: "Ring us anyway. We’ve driven further for less." as ReactNode,
  noTown: "Pick it here or on the map." as ReactNode,
  needsTown: "Tell us which town.",
  name: "Your name",
  needsName: "Who should Josie ask for?",
  phone: "Your number",
  needsPhone: "Josie needs a number to ring.",
  photo: "A photo of the ceiling, if you have one",
  send: "Ask Josie to call",
  sending: "Sending",
  /** Where scripts are off and there is no `action`. */
  noScript: (phone: string) =>
    `This form can’t send without JavaScript. Ring ${phone} instead.`,
  sent: (phone: string) => `Josie will ring ${phone} before 5.`,
  failed: "That didn’t send. Everything is still here, so try again.",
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
  /** The towns you go to. They are on the list, and on the map when each has a position. */
  places: readonly ContactMapPlace[];
  /** Where you set out from, in percent across and down. */
  yard?: { label: string; x: number; y: number };
  /** The map itself, 4 wide and 3 high: a drawing, a picture or a live map. Without it, or without every position, the names of the towns take its place. */
  map?: ReactNode;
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
  /** The address the form posts to. A server action can't be passed here. It gets `town`, `name`, `phone` and `photo`, so the form also works before the scripts load or without them. A town that isn't on the list is `elsewhere`. Without it, the button waits for the scripts. */
  action?: string;
  /** What the visitor picked on the page before, such as "Metal roof". It stands over the form and goes along with it. */
  about?: string;
  /** Asks for the photo first, for people who came to send one. */
  photoFirst?: boolean;
  /** The name of a hidden field for bots, which fill in everything, such as "subject". Pick one that no browser or password manager knows, so not "website" or "company". The `action` gets it too. */
  trap?: string;
  /** Which side the map is on, on wide screens. */
  mapSide?: "end" | "start";
  /** Draws the road when a town is picked. Otherwise it is just there. */
  drawRoad?: boolean;
  /** The largest photo, in bytes. */
  maxPhotoSize?: number;
  /** A line by the button, such as what happens after it. */
  note?: ReactNode;
  /** Every word that isn't yours yet. */
  text?: Partial<ContactMapText>;
}

const elsewhere = "elsewhere";

const subscribeToNothing = () => () => {};

export function ContactMap({
  title,
  headingLevel = 2,
  places,
  yard,
  map,
  defaultTown,
  details,
  onSend,
  action,
  about,
  photoFirst = false,
  trap,
  mapSide = "end",
  drawRoad = true,
  maxPhotoSize = 10_000_000,
  note,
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
  /** The plain list had the focus when the real one took its place. */
  const hadFocus = useRef(false);
  /** False in the server's HTML, and until the scripts have taken over. */
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const [town, setTown] = useState<string | null>(defaultTown ?? null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [photo, setPhoto] = useState<File>();
  const [checked, setChecked] = useState(false);
  const [status, setStatus] = useState<"open" | "sending" | "failed">("open");
  const [sent, setSent] = useState<{ phone: string; height: number }>();

  const place = places.find(({ name }) => name === town);
  /** Only a town with a place on it can be on the map. */
  const spots = places.flatMap(({ x, y, ...rest }) =>
    x === undefined || y === undefined ? [] : [{ ...rest, x, y }],
  );
  const hasMap = !!map && !!yard && spots.length === places.length;
  const line = place
    ? place.line
    : town === elsewhere
      ? words.elsewhereLine
      : hasMap
        ? words.noTown
        : text?.noTown;
  // Seven digits, however they are written.
  const hasPhone = phone.replace(/\D/g, "").length >= 7;

  // What someone did before the scripts were there still counts.
  useLayoutEffect(() => {
    const get = (field: string) =>
      form.current?.querySelector<HTMLInputElement>(`[name=${field}]`)?.value;
    const [typedName, typedPhone] = [get("name"), get("phone")];
    if (typedName) setName(typedName);
    if (typedPhone) setPhone(typedPhone);
    const list = form.current?.querySelector("select");
    if (!list) return;
    if (list.value) setTown(list.value);
    hadFocus.current = list === document.activeElement;
  }, []);
  useEffect(() => {
    if (!ready) return;
    if (hadFocus.current) {
      hadFocus.current = false;
      form.current?.querySelector<HTMLElement>("[role=combobox]")?.focus();
    }
    const file = form.current?.querySelector<HTMLInputElement>("[type=file]");
    if (file?.files?.length) {
      file.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }, [ready]);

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
    if (!town || !name.trim() || !hasPhone) {
      const field = !town
        ? "[role=combobox]"
        : name.trim()
          ? "[name=phone]"
          : "[name=name]";
      form.current?.querySelector<HTMLElement>(field)?.focus();
      return;
    }
    isSending.current = true;
    setStatus("sending");
    try {
      await onSend({
        town: place?.name ?? null,
        name: name.trim(),
        phone: phone.trim(),
        photo,
        about,
        trapped:
          (trap &&
            form.current?.querySelector<HTMLInputElement>("[data-trap]")
              ?.value) ||
          undefined,
      });
      setSent({
        phone: phone.trim(),
        height:
          form.current?.querySelector<HTMLElement>("[data-fields]")
            ?.offsetHeight ?? 0,
      });
      setName("");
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

  const towns = [
    ...places.map(({ name }) => ({ value: name, label: name })),
    { value: elsewhere, label: words.elsewhere },
  ];
  const left = mapSide === "start";
  const fields = cn("min-w-0 lg:col-span-4", left && "lg:col-start-9");

  const photoField = (
    <div
      inert={status === "sending"}
      className={cn(photoFirst && "mt-8 md:mt-10")}
    >
      <FileUpload
        name="photo"
        label={words.photo}
        multiple={false}
        accept="image/*"
        maxSize={maxPhotoSize}
        onFilesChange={([first]) => setPhoto(first?.file)}
        // Like the other fields, only the border says it has focus.
        className="[&>div]:has-[input:focus-visible]:border-solid [&>div]:has-[input:focus-visible]:border-foreground [&>div]:has-[input:focus-visible]:outline-hidden"
      />
    </div>
  );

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
        action={action}
        method="post"
        encType="multipart/form-data"
        // The browser checks it until the scripts can.
        noValidate={ready}
        onSubmit={send}
        className="mx-auto grid w-full max-w-7xl gap-x-6 gap-y-6 lg:grid-cols-12 lg:grid-rows-[auto_1fr_auto] xl:gap-x-8"
      >
        <div className={fields}>
          <Heading
            id={`${id}-title`}
            className="text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl"
          >
            {title}
          </Heading>
          {about && (
            <p className="mt-3 text-lg font-semibold text-pretty wrap-anywhere md:mt-4">
              {words.about(about)}
            </p>
          )}
          {photoFirst && !sent && photoField}
          {ready ? (
            <Select
              label={words.town}
              placeholder={words.townPlaceholder}
              options={towns}
              value={town}
              onValueChange={pick}
              error={checked && !town ? words.needsTown : undefined}
              className={photoFirst ? "mt-6" : "mt-8 md:mt-10"}
            />
          ) : (
            // The same list, but one that works without scripts.
            <label
              className={cn("block", photoFirst ? "mt-6" : "mt-8 md:mt-10")}
            >
              <span className="mb-1.5 block text-sm font-medium">
                {words.town}
              </span>
              <span className="relative block">
                <select
                  name="town"
                  required
                  defaultValue={town ?? ""}
                  className="block h-11 w-full cursor-pointer appearance-none truncate rounded-lg border border-input bg-card pr-9 pl-3 text-base text-card-foreground has-[option[value='']:checked]:text-muted-foreground focus:border-foreground focus:outline-hidden"
                >
                  <option value="">{words.townPlaceholder}</option>
                  {towns.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <svg
                  aria-hidden
                  viewBox="0 0 16 16"
                  className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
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
              </span>
            </label>
          )}
          {/* Room for two lines, so what follows stays where it is. */}
          <p
            role="status"
            className={cn(
              "text-pretty not-empty:mt-3",
              (hasMap || places.some((one) => one.line)) && "min-h-14",
              town
                ? "text-lg"
                : "text-sm text-muted-foreground noscript:invisible",
            )}
          >
            {line}
          </p>
        </div>

        <div
          className={cn(
            "min-w-0 lg:col-span-7 lg:row-start-1",
            hasMap && "lg:row-span-2",
            left ? "lg:col-start-1" : "lg:col-start-6",
          )}
        >
          {hasMap ? (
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
                {spots.map(({ name, road }) => {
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
                            "transition-[stroke-dashoffset,opacity] motion-reduce:transition-opacity motion-reduce:duration-150",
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
              {spots.map(({ name, x, y }) => {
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
                        "size-4 rounded-full border-3 transition-colors duration-(--duration) ease-(--ease) group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ring motion-reduce:duration-150",
                        on
                          ? "border-primary bg-primary"
                          : "border-foreground bg-card group-hover:border-primary",
                      )}
                    />
                    <span
                      className={cn(
                        "mb-0.5 rounded-md px-1.5 transition-colors duration-(--duration) ease-(--ease) motion-reduce:duration-150",
                        on
                          ? "bg-primary text-primary-foreground"
                          : "bg-card text-card-foreground group-hover:text-primary",
                      )}
                    >
                      {name}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            // A phone has the list in the field, a few lines above.
            <ul
              aria-label={words.town}
              className="-mx-3 -mt-1 hidden grid-cols-2 gap-x-6 gap-y-1 lg:grid"
            >
              {places.map(({ name }) => (
                <li key={name} className="min-w-0">
                  <button
                    type="button"
                    aria-pressed={name === town}
                    onClick={() => pick(name)}
                    className={cn(
                      "cursor-pointer rounded-lg px-3 py-1 text-left text-3xl leading-tight font-semibold tracking-[-0.02em] wrap-anywhere transition-colors duration-(--duration) ease-(--ease) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:duration-150 xl:text-4xl",
                      name === town
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground hover:bg-accent hover:text-accent-foreground",
                    )}
                  >
                    {name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={cn(fields, "lg:row-span-2 lg:row-start-2")}>
          {sent ? (
            <div
              style={{ minHeight: sent.height }}
              className="transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150 starting:opacity-0"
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
                      ?.querySelector<HTMLElement>("[name=name]")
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
                name="name"
                required={!ready}
                requiredMark={false}
                label={words.name}
                autoComplete="name"
                value={name}
                readOnly={status === "sending"}
                onChange={(event) => setName(event.target.value)}
                error={checked && !name.trim() ? words.needsName : undefined}
              />
              <TextField
                name="phone"
                required={!ready}
                requiredMark={false}
                type="tel"
                label={words.phone}
                autoComplete="tel"
                value={phone}
                readOnly={status === "sending"}
                onChange={(event) => setPhone(event.target.value)}
                error={checked && !hasPhone ? words.needsPhone : undefined}
              />
              {!photoFirst && photoField}
              {trap && (
                // Out of sight, of the Tab key and of screen readers. Bots skip
                // what isn't displayed at all.
                <div aria-hidden className="sr-only">
                  <label>
                    Leave this empty
                    <input
                      data-trap
                      name={trap}
                      tabIndex={-1}
                      autoComplete="off"
                      // 1Password, LastPass and Bitwarden.
                      data-1p-ignore
                      data-lpignore="true"
                      data-bwignore
                    />
                  </label>
                </div>
              )}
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
                  // Without an `action` a press would only reload the page, so it
                  // waits for the scripts. That is short, and it doesn't show.
                  disabled={!ready && !action}
                  aria-describedby={note ? `${id}-note` : undefined}
                  className="w-full px-4 disabled:cursor-pointer disabled:opacity-100 md:w-auto md:px-6"
                >
                  {words.send}
                </Button>
                {note && (
                  <p
                    id={`${id}-note`}
                    className="mt-3 text-sm text-pretty wrap-anywhere text-muted-foreground"
                  >
                    {note}
                  </p>
                )}
                {!action && (
                  <noscript>
                    <p className="mt-4 text-base text-pretty">
                      {words.noScript(details.phone.label)}
                    </p>
                  </noscript>
                )}
              </div>
            </div>
          )}
        </div>

        <address
          className={cn(
            "grid gap-6 pt-2 text-base not-italic sm:grid-cols-3 lg:col-span-7",
            hasMap ? "lg:row-start-3" : "lg:row-start-2",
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
