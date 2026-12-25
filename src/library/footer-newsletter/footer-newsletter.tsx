"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ElementType,
  type FormEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/library/button/button";
import { TextField } from "@/library/text-field/text-field";

export type FooterNewsletterLink = { label: ReactNode; href: string };

export interface FooterNewsletterProps extends Omit<
  ComponentProps<"footer">,
  "title" | "children"
> {
  /** What arrives and when. */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3;
  /** The last letter, as it was sent. */
  letter?: ReactNode;
  /** The day it was sent. */
  letterDate?: ReactNode;
  /** Called with an address that looks right. Return a promise and the button waits. Return "already" for someone who is on the list. */
  onSubscribe?: (email: string) => void | "already" | Promise<void | "already">;
  emailLabel?: string;
  subscribeLabel?: string;
  /** Takes the place of the field once it is sent. */
  sentText?: string;
  /** The same for someone who was on the list. */
  alreadyText?: string;
  /** Shown when the field is empty. */
  emptyError?: string;
  /** Shown when the address has no @ or nothing before or after it. */
  invalidError?: string;
  /** Shown when the address stops before its ending. */
  endingError?: string;
  /** Shown when the promise fails. */
  errorLabel?: string;
  links?: readonly FooterNewsletterLink[];
  /** What screen readers call the list of links. */
  linksLabel?: string;
  /** Name, address, phone and email. */
  address?: ReactNode;
  legal?: ReactNode;
  /** An `<img>` above the title on phones and tablets. A wide screen has the letter and the form side by side, and no photo. */
  image?: ReactNode;
  /** Always dark, or the quiet ground of the page. */
  tone?: "dark" | "muted";
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

export function FooterNewsletter({
  title,
  headingLevel = 2,
  letter,
  letterDate,
  onSubscribe,
  emailLabel = "Your email",
  subscribeLabel = "Send me the next one",
  sentText = "You’re on the list.",
  alreadyText = "You’re on the list already.",
  emptyError = "Write your email first.",
  invalidError = "An email looks like name@example.com.",
  endingError = "That email is missing its ending, such as .com",
  errorLabel = "That didn’t go through. Try again.",
  links = [],
  linksLabel = "Footer",
  address,
  legal,
  image,
  tone = "dark",
  linkComponent: Link = "a",
  className,
  ...props
}: FooterNewsletterProps) {
  const Heading = `h${headingLevel}` as const;
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<string>();
  const field = useRef<HTMLInputElement>(null);
  const answer = useRef<HTMLParagraphElement>(null);

  // If the form had focus, that is gone with it, and the answer takes it.
  useEffect(() => {
    if (sent && document.activeElement === document.body) {
      answer.current?.focus({ preventScroll: true });
    }
  }, [sent]);

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const address = email.trim();
    const [name, domain = ""] = address.split(/@(?=[^@]*$)/);
    const problem = !address
      ? emptyError
      : !name || !domain || /\s/.test(address)
        ? invalidError
        : !/[^.]\.[^.]{2,}$/.test(domain)
          ? endingError
          : undefined;
    setError(problem);
    if (problem) {
      field.current?.focus();
      return;
    }
    setSending(true);
    try {
      const result = await onSubscribe?.(address);
      setSent(result === "already" ? alreadyText : sentText);
    } catch {
      setError(errorLabel);
    } finally {
      setSending(false);
    }
  }

  return (
    <footer
      {...props}
      className={cn(
        "px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        // The class is for projects that set the mode with one.
        tone === "dark" ? "dark bg-background [color-scheme:dark]" : "bg-muted",
        className,
      )}
    >
      <div className="mx-auto grid w-full max-w-7xl gap-x-6 gap-y-8 lg:grid-cols-12 xl:gap-x-8">
        {image && (
          <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-muted md:aspect-21/9 lg:hidden [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover">
            {image}
          </div>
        )}
        <div className="min-w-0 lg:col-span-6">
          <Heading className="text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl">
            {title}
          </Heading>
          {letter && (
            <blockquote className="mt-6 text-xl leading-relaxed text-pretty wrap-anywhere md:mt-8 xl:text-2xl xl:leading-relaxed">
              {letter}
            </blockquote>
          )}
          {letter && letterDate && (
            <p className="mt-3 text-base text-muted-foreground">{letterDate}</p>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-8 lg:col-span-5 lg:col-start-8 lg:justify-between lg:gap-12">
          {sent ? (
            <p
              ref={answer}
              tabIndex={-1}
              role="status"
              // As tall as the form was, so the links stay where they are.
              className="flex min-h-31 items-center text-xl text-pretty outline-none sm:min-h-17.5"
            >
              {sent}
            </p>
          ) : (
            <form
              noValidate
              onSubmit={subscribe}
              className="grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_auto]"
            >
              <TextField
                ref={field}
                type="email"
                name="email"
                autoComplete="email"
                autoCapitalize="none"
                enterKeyHint="send"
                label={emailLabel}
                value={email}
                readOnly={sending}
                error={error}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError(undefined);
                }}
              />
              <Button
                type="submit"
                size="lg"
                loading={sending}
                // Level with the field, which has a label above it.
                className="px-5 sm:mt-6.5 sm:h-11"
              >
                {subscribeLabel}
              </Button>
            </form>
          )}
          {(links.length > 0 || address || legal) && (
            <div className="flex flex-col gap-6">
              {links.length > 0 && (
                <nav aria-label={linksLabel}>
                  <ul className="flex flex-wrap gap-x-6">
                    {links.map(({ label, href }) => (
                      <li key={href}>
                        <Link
                          href={href}
                          className="flex min-h-11 items-center rounded-sm text-base underline-offset-4 wrap-anywhere hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:min-h-8"
                        >
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
              {address && (
                <address className="text-base wrap-anywhere text-muted-foreground not-italic [&_a]:inline-block [&_a]:rounded-sm [&_a]:py-1.5 lg:[&_a]:py-0 [&_a]:underline-offset-4 [&_a]:hover:underline [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-2 [&_a]:focus-visible:outline-ring">
                  {address}
                </address>
              )}
              {legal && (
                <p className="text-sm text-pretty text-muted-foreground">
                  {legal}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
