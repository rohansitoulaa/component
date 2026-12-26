"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useTransition } from "react";
import { Alert } from "@/library/alert/alert";
import { Button, getButtonClass } from "@/library/button/button";
import { EmptyState } from "@/library/empty-state/empty-state";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import type { Problem } from "../../lib/data/types";
import { getNotesPath } from "../../lib/query";
import { thrownAway } from "../../lib/statuses";
import { setup } from "../../lib/setup";
import { texts } from "../../lib/texts";
import { getFirstName } from "../../lib/words";
import { useApp } from "./app-context";
import { PageHeader } from "./app-frame";
import { RingLink } from "./ring-link";

const { problems: words, pages } = texts;
/** What each page shows, for when it doesn't come. */
const { list, people, week, settings } = words;
const failed = { list, people, week, settings };

/** Takes the place of a page that has nothing to show. */
export function PageProblem({
  title,
  problem,
  what = "list",
}: {
  /** What the page is called when all is well. */
  title: string;
  problem: Problem;
  what?: keyof typeof failed;
}) {
  const { me, to, refresh, has } = useApp();

  if (problem === "signed-out") return <SignedOut />;
  if (problem === "not-found") {
    const isPerson = what === "people";
    return (
      <>
        <PageHeader
          title={isPerson ? words.nobody : words.noNote}
          detail={
            isPerson
              ? words.getNobodyDetail(me.place.name)
              : has.throwAway
                ? words.noNoteDetail
                : words.noNoteAnywhere
          }
        />
        <div className="px-4 md:px-8">
          <SiteLink
            href={to(
              isPerson
                ? "/people"
                : getNotesPath({
                    status: has.throwAway ? thrownAway : undefined,
                  }),
            )}
            className={getButtonClass({ className: "max-md:h-11" })}
          >
            {isPerson
              ? pages.people
              : has.throwAway
                ? words.lookThere
                : pages.list}
          </SiteLink>
        </div>
      </>
    );
  }
  if (problem === "not-allowed") {
    const { owner } = me.place;
    return (
      <>
        <PageHeader
          title={words.getNotOpen(title)}
          detail={owner && words.getDecides(getFirstName(owner.name))}
        />
        <div className="px-4 md:px-8">
          <RingLink person={owner} meId={me.id} className="max-md:h-11" />
        </div>
      </>
    );
  }
  return (
    <>
      <PageHeader title={title} />
      <Failed title={failed[what]} onRetry={refresh} />
    </>
  );
}

function TryAgain({
  variant,
  onRetry,
}: {
  variant?: "outline";
  onRetry: () => void;
}) {
  const [isTrying, startTrying] = useTransition();
  const button = useRef<HTMLButtonElement>(null);

  // When it worked, the button is gone. Whoever pressed it goes on in the page.
  useLayoutEffect(() => {
    const pressed = button.current;
    return () => {
      if (document.activeElement !== pressed) return;
      requestAnimationFrame(() => {
        if (document.activeElement === document.body) {
          document.getElementById("content")?.focus({ preventScroll: true });
        }
      });
    };
  }, []);

  return (
    <Button
      ref={button}
      variant={variant}
      className="max-md:h-11"
      loading={isTrying}
      loadingLabel={words.trying}
      onClick={() => startTrying(onRetry)}
    >
      {words.tryAgain}
    </Button>
  );
}

function Failed({ title, onRetry }: { title: string; onRetry: () => void }) {
  return (
    <div className="max-w-2xl px-4 md:px-8">
      <Alert
        tone="danger"
        title={title}
        action={<TryAgain variant="outline" onRetry={onRetry} />}
      >
        {words.unchanged}
      </Alert>
    </div>
  );
}

/** The code broke. Only app/(app)/error.tsx shows this. */
export function PageBroke({ onRetry }: { onRetry: () => void }) {
  const { to } = useApp();
  return (
    <>
      <PageHeader title={words.broke} detail={words.brokeDetail} />
      <div className="flex flex-wrap gap-2 px-4 md:px-8">
        <TryAgain onRetry={onRetry} />
        <SiteLink
          href={to("/")}
          className={getButtonClass({
            variant: "outline",
            className: "max-md:h-11",
          })}
        >
          {words.toStart}
        </SiteLink>
      </div>
    </>
  );
}

/** Nobody knows who is there, so there isn't a menu either. */
export function NoAnswer() {
  const router = useRouter();
  return (
    <main className="mx-auto max-w-2xl py-16">
      <Failed title={failed.list} onRetry={() => router.refresh()} />
    </main>
  );
}

/** Without a person there is nothing else to show. */
export function SignedOut() {
  const isOpen = setup.data === "own" && setup.signIn === "none";
  return (
    <div className="grid min-h-[70svh] place-items-center px-4">
      <EmptyState
        headingLevel={2}
        size="lg"
        title={isOpen ? words.unchecked : words.signedOut}
        description={isOpen ? words.uncheckedDetail : undefined}
        action={
          setup.signIn === "own" && (
            <SiteLink href="/sign-in" className={getButtonClass()}>
              {pages.signIn}
            </SiteLink>
          )
        }
      />
    </div>
  );
}

/** For an address that no page has. It doesn't know who is there. */
export function NothingHere() {
  return (
    <main className="grid min-h-[80svh] place-items-center">
      <EmptyState
        headingLevel={1}
        title={words.nothing}
        action={
          <SiteLink
            // From there the first page is found that this app has.
            href="/"
            className={getButtonClass({ className: "max-md:h-11" })}
          >
            {words.toStart}
          </SiteLink>
        }
      />
    </main>
  );
}
