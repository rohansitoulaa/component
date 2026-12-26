"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { Alert } from "@/library/alert/alert";
import { Button, getButtonClass } from "@/library/button/button";
import { TextArea } from "@/library/text-area/text-area";
import { TextField } from "@/library/text-field/text-field";
import { PhoneText } from "@/templates/shared/components/site/phone-text";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { getRingBack, type Clock } from "@/templates/shared/lib/site";
import type { Site } from "@/templates/shared/lib/site-type";
import { trapField } from "@/templates/shared/lib/trap";
import type { Copy } from "../../lib/agency-type";
import type { AskAnswer } from "../../lib/ask-answer";
import type { Nights, Party } from "../../lib/places-type";
import { labels } from "../../lib/words";
import { setKept } from "./kept";
import { textLink } from "./page-section";
import { useScripts } from "./use-scripts";

type House = {
  slug: string;
  name: string;
  total: string;
  /** All of them have one, or none has. */
  photo: ReactNode;
};
type Move = "up" | "down";
type Status =
  | { kind: "open" | "sending" }
  | { kind: "failed"; why?: AskAnswer["why"] }
  | { kind: "sent"; email: string; when: string };

const small = getButtonClass({
  variant: "outline",
  size: "sm",
  className: "pointer-coarse:h-11",
});

export function AskForm({
  words,
  phone,
  clock,
  privacyHref,
  privacyLabel,
  roadHref,
  roadLabel,
  pageHref,
  nights,
  party,
  houses,
  extras,
  leftOut,
  onSend,
  action,
  children,
}: {
  words: Copy["ask"];
  phone: Site["phone"];
  clock: Clock;
  privacyHref?: string;
  privacyLabel: string;
  roadHref: string;
  roadLabel: string;
  /** This page with its nights and people, without houses. */
  pageHref: string;
  nights: Nights;
  party: Party;
  /** Those that fit, in the order of the address. */
  houses: House[];
  /** What can come on top, under the list. */
  extras: ReactNode;
  /** The slugs that didn't fit in. Without scripts one moves up when there is room. */
  leftOut: string[];
  onSend: (form: FormData) => Promise<AskAnswer>;
  action?: string;
  /** What stands over the form. Once it is sent, the answer does. */
  children: ReactNode;
}) {
  const hasScripts = useScripts();
  const [order, setOrder] = useState(() => houses.map(({ slug }) => slug));
  const [status, setStatus] = useState<Status>({ kind: "open" });
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [said, setSaid] = useState("");
  const root = useRef<HTMLFormElement>(null);
  const list = useRef<HTMLHeadingElement>(null);
  const answer = useRef<HTMLHeadingElement>(null);
  /** What gets the focus once the new order is on the page. */
  const next = useRef<string>(undefined);

  const inOrder = order.flatMap(
    (slug) => houses.find((house) => house.slug === slug) ?? [],
  );

  useEffect(() => {
    if (next.current === undefined) return;
    const button = root.current?.querySelector<HTMLElement>(next.current);
    (button ?? list.current)?.focus();
    next.current = undefined;
  }, [order]);

  const isSent = status.kind === "sent";
  useEffect(() => {
    if (isSent) answer.current?.focus();
  }, [isSent]);

  const getOrder = (slug: string, move: Move) => {
    const at = order.indexOf(slug);
    const to = at + (move === "up" ? -1 : 1);
    return order.with(at, order[to]).with(to, slug);
  };
  const getHref = (slugs: string[]) =>
    `${pageHref}${pageHref.includes("?") ? "&" : "?"}places=${[...slugs, ...leftOut].join(",")}`;

  /** The address is what gets sent to somebody, so it has the new order too. */
  function change(slugs: string[], focus: string) {
    if (status.kind === "sending") return;
    next.current = focus;
    setOrder(slugs);
    setKept(slugs);
    const url = new URL(window.location.href);
    url.searchParams.set("places", slugs.join(","));
    window.history.replaceState(null, "", url.href.replaceAll("%2C", ","));
  }

  function moveHouse({ slug, name }: House, move: Move) {
    const slugs = getOrder(slug, move);
    const place = slugs.indexOf(slug);
    // At an end only the other button is left.
    const button =
      place === 0 ? "down" : place === slugs.length - 1 ? "up" : move;
    change(slugs, `[data-move="${slug} ${button}"]`);
    setSaid(
      words.moved.replace("{house}", name).replace("{place}", `${place + 1}`),
    );
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === "sending") return;
    const form = new FormData(event.currentTarget);
    const [name, email] = ["name", "email"].map((key) =>
      String(form.get(key)).trim(),
    );
    const wrong = {
      name: name ? undefined : words.nameMissing,
      email: !email
        ? words.emailMissing
        : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
          ? undefined
          : words.emailWrong,
    };
    setErrors(wrong);
    const first = wrong.name ? "name" : wrong.email ? "email" : undefined;
    if (first) {
      event.currentTarget
        .querySelector<HTMLInputElement>(`[name="${first}"]`)
        ?.focus();
      return;
    }
    setStatus({ kind: "sending" });
    const { sent, why } = await onSend(form).catch((): AskAnswer => ({
      sent: false,
    }));
    // From the moment it was sent, because the hour goes on.
    const now = clock.now ? new Date(clock.now) : new Date();
    if (sent) {
      setKept([]);
      // Loading the page again shows the answer, and doesn't ask a second time.
      if (root.current) {
        const [path] = pageHref.split("?");
        window.history.replaceState(null, "", `${path}/sent`);
      }
    }
    setStatus(
      sent
        ? {
            kind: "sent",
            email,
            when: clock.hours.length > 0 ? getRingBack(clock, now) : "",
          }
        : { kind: "failed", why },
    );
  }

  if (status.kind === "sent") {
    return (
      <div className="max-w-3xl">
        <h1
          ref={answer}
          tabIndex={-1}
          className="text-4xl font-semibold tracking-[-0.02em] text-balance outline-none md:text-5xl xl:text-6xl"
        >
          {words.sentTitle}
        </h1>
        <p className="mt-4 text-lg text-pretty wrap-anywhere">
          {words.sent
            .replace("{email}", () => status.email)
            // Without hours nobody can say when.
            .replace(status.when ? "{when}" : " {when}", status.when)}
        </p>
        <ol className="mt-6 list-decimal space-y-2 pl-6 text-lg">
          {inOrder.map(({ slug, name, total }) => (
            <li key={slug}>
              {name}, <span className="tabular-nums">{total}</span>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-lg">
          <SiteLink href={roadHref} className={textLink}>
            {roadLabel}
          </SiteLink>
        </p>
      </div>
    );
  }

  const failed =
    status.kind !== "failed"
      ? undefined
      : status.why === "over"
        ? words.overPage
        : status.why === "changed"
          ? words.changedPage
          : words.failed.replace("{phone}", phone?.label ?? "");

  return (
    <>
      {children}
      {inOrder.length > 1 && (
        <p className="mt-2 max-w-[60ch] text-base text-pretty text-muted-foreground md:text-lg">
          {words.text}
        </p>
      )}
      <form
        ref={root}
        method="post"
        action={action}
        onSubmit={send}
        noValidate={hasScripts}
        className="mt-10 grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
      >
        <div>
          <h2 ref={list} tabIndex={-1} className="sr-only">
            {roadLabel}
          </h2>
          <ol className="divide-y divide-border border-y border-border">
            {inOrder.map((house, index) => {
              const { slug, name, total, photo } = house;
              const moves = (["up", "down"] as const).filter((move) =>
                move === "up" ? index > 0 : index < inOrder.length - 1,
              );
              const rest = order.filter((one) => one !== slug);
              return (
                <li
                  key={slug}
                  className={cn(
                    "grid items-start gap-x-4 gap-y-3 py-5 md:gap-x-6",
                    photo
                      ? "grid-cols-[5rem_minmax(0,1fr)_auto] md:grid-cols-[10rem_minmax(0,1fr)_auto]"
                      : "grid-cols-[minmax(0,1fr)_auto]",
                  )}
                >
                  {photo && (
                    <div className="relative aspect-4/3 overflow-hidden rounded-lg bg-muted md:row-span-2 [&_img]:absolute [&_img]:size-full [&_img]:object-cover">
                      {photo}
                    </div>
                  )}
                  <div>
                    <h3 className="text-xl leading-tight font-semibold text-balance wrap-anywhere md:text-2xl md:leading-tight">
                      {name}
                    </h3>
                    {inOrder.length > 1 && (
                      <p className="mt-1 text-base text-pretty text-muted-foreground">
                        {words.order[Math.min(index, 2)].replace(
                          "{house}",
                          inOrder[index - 1]?.name ?? "",
                        )}
                      </p>
                    )}
                  </div>
                  <p className="text-xl leading-tight font-semibold tabular-nums md:text-2xl md:leading-tight">
                    {total}
                  </p>
                  {inOrder.length > 1 && (
                    <div
                      className={cn(
                        "flex flex-wrap gap-2",
                        photo
                          ? "col-span-3 md:col-span-2 md:col-start-2"
                          : "col-span-2",
                      )}
                    >
                      {moves.map((move) =>
                        hasScripts ? (
                          <button
                            key={move}
                            type="button"
                            data-move={`${slug} ${move}`}
                            aria-label={`${words[move]}, ${name}`}
                            onClick={() => moveHouse(house, move)}
                            className={small}
                          >
                            {words[move]}
                          </button>
                        ) : (
                          <a
                            key={move}
                            href={getHref(getOrder(slug, move))}
                            aria-label={`${words[move]}, ${name}`}
                            className={small}
                          >
                            {words[move]}
                          </a>
                        ),
                      )}
                      {hasScripts ? (
                        <button
                          type="button"
                          aria-label={`${words.remove}, ${name}`}
                          onClick={() => {
                            change(rest, "h2");
                            setSaid("");
                          }}
                          className={small}
                        >
                          {words.remove}
                        </button>
                      ) : (
                        <a
                          href={getHref(rest)}
                          aria-label={`${words.remove}, ${name}`}
                          className={small}
                        >
                          {words.remove}
                        </a>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          {extras}
          <p role="status" className="sr-only">
            {said}
          </p>
        </div>

        <div className="flex flex-col gap-5">
          <input type="hidden" name="places" value={order.join(",")} />
          {Object.entries({ ...nights, ...party }).map(([key, value]) => (
            <input key={key} type="hidden" name={key} value={value} />
          ))}
          <TextField
            name="name"
            label={words.name}
            autoComplete="name"
            required
            requiredMark={false}
            maxLength={200}
            size="lg"
            error={errors.name}
            onChange={() => setErrors((all) => ({ ...all, name: undefined }))}
          />
          <TextField
            name="email"
            type="email"
            label={words.email}
            autoComplete="email"
            required
            requiredMark={false}
            maxLength={254}
            size="lg"
            error={errors.email}
            onChange={() => setErrors((all) => ({ ...all, email: undefined }))}
          />
          <TextArea
            name="note"
            label={words.note}
            hint={words.noteHint}
            maxLength={2000}
            minRows={3}
          />
          <div aria-hidden className="sr-only">
            <label>
              {labels.trap}
              <input
                data-trap
                name={trapField}
                tabIndex={-1}
                autoComplete="off"
                data-1p-ignore
                data-lpignore="true"
                data-bwignore
              />
            </label>
          </div>
          <div role="alert">
            {failed && (
              <Alert
                role={undefined}
                tone="danger"
                title={<PhoneText text={failed} phone={phone} />}
              />
            )}
          </div>
          <Button
            type="submit"
            size="lg"
            loading={status.kind === "sending"}
            className="w-full"
          >
            {words.send}
          </Button>
          <p className="text-base text-pretty">{words.after}</p>
          <p className="text-sm text-pretty text-muted-foreground">
            {words.privacy}
            {privacyHref && (
              <>
                {" "}
                <SiteLink href={privacyHref} className={textLink}>
                  {privacyLabel}
                </SiteLink>
              </>
            )}
          </p>
        </div>
      </form>
    </>
  );
}
