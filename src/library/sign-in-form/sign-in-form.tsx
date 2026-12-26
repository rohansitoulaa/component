"use client";

import {
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/library/button/button";
import { TextField } from "@/library/text-field/text-field";

export interface SignInFormProps extends Omit<
  ComponentProps<"section">,
  "title" | "onSubmit"
> {
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2;
  description?: ReactNode;
  /** Stands above the field, such as an Alert. */
  notice?: ReactNode;
  /** Called with the address. Return a promise and the button waits. A sentence that comes back takes the place of `sentText`. Throw when it couldn't be sent. */
  onSubmit?: (email: string) => Promise<ReactNode | void> | ReactNode | void;
  /** The address the form posts to, so it also works without scripts. */
  action?: string;
  /** What the field is called in that form. */
  name?: string;
  fieldLabel?: string;
  submitLabel?: string;
  /** Said once it was sent. It never says whether the address is known. */
  sentText?: ReactNode;
  /** Said when it couldn't be sent. The address stays in the field. */
  errorText?: ReactNode;
  /** Said under the field when what is in it can't be an address. */
  wrongEmailText?: string;
  /** Other ways in, such as a link. */
  children?: ReactNode;
}

const subscribeToNothing = () => () => {};

export function SignInForm({
  title,
  headingLevel = 1,
  description,
  notice,
  onSubmit,
  action,
  name = "email",
  fieldLabel = "Email",
  submitLabel = "Send me a link",
  sentText = "If we know that address, a link is on its way to it.",
  errorText = "That didn’t get through. Try again.",
  wrongEmailText = "That email isn’t finished. It needs an @ and an ending.",
  children,
  className,
  ...props
}: SignInFormProps) {
  const Heading = `h${headingLevel}` as const;
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const [isWrong, setIsWrong] = useState(false);
  const [state, setState] = useState<"ready" | "sending" | "sent" | "failed">(
    "ready",
  );
  const [answer, setAnswer] = useState<ReactNode>();
  /** False in the server's HTML, and until the scripts have taken over. */
  const isReady = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  async function send() {
    if (state === "sending" || !onSubmit) return;
    const email = field.current?.value.trim() ?? "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setIsWrong(true);
      setState("ready");
      field.current?.focus();
      return;
    }
    setIsWrong(false);
    setState("sending");
    try {
      setAnswer((await onSubmit(email)) || sentText);
      setState("sent");
    } catch {
      setState("failed");
    }
  }

  return (
    <section
      {...props}
      aria-labelledby={id}
      className={cn(
        "w-full bg-background px-4 py-12 text-foreground md:px-8",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-sm">
        <Heading
          id={id}
          className="text-2xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere"
        >
          {title}
        </Heading>
        {description && (
          <p className="mt-2 text-pretty wrap-anywhere text-muted-foreground">
            {description}
          </p>
        )}
        {notice && <div className="mt-6">{notice}</div>}
        <form
          // Never "get": the address of a person would stand in the page's own.
          method="post"
          action={action}
          noValidate={isReady}
          onSubmit={(event) => {
            if (!onSubmit) return;
            event.preventDefault();
            send();
          }}
          className={cn(
            "mt-6 grid gap-4",
            // It has nowhere to go without them.
            !action && "noscript:hidden",
          )}
        >
          <TextField
            ref={field}
            label={fieldLabel}
            name={name}
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
            requiredMark={false}
            error={isWrong ? wrongEmailText : undefined}
            onChange={() => {
              setIsWrong(false);
              if (state !== "sending") setState("ready");
            }}
          />
          <Button
            type="submit"
            loading={state === "sending"}
            // Before that it would post to this page, and nobody would hear it.
            disabled={!isReady && !action}
            className="h-11 w-full"
          >
            {submitLabel}
          </Button>
          <div role="status" className="min-h-6 text-pretty wrap-anywhere">
            {state === "sent" && answer}
            {state === "failed" && (
              <span className="text-destructive">{errorText}</span>
            )}
          </div>
        </form>
        {children && <div className="mt-4">{children}</div>}
      </div>
    </section>
  );
}
