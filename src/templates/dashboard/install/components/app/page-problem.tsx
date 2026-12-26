"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useTransition } from "react";
import { Alert } from "@/library/alert/alert";
import { Button, getButtonClass } from "@/library/button/button";
import { EmptyState } from "@/library/empty-state/empty-state";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { app } from "../../lib/app";
import type { Problem } from "../../lib/data/types";
import { getNotesPath } from "../../lib/query";
import { setup } from "../../lib/setup";
import { getFirstName } from "../../lib/words";
import { useApp } from "./app-context";
import { PageHeader } from "./app-frame";
import { RingLink } from "./ring-link";

/** What each page shows, for when it doesn't come. */
const failed = {
  notes: "The notes didn’t come through.",
  people: "The list didn’t come through.",
  week: "The figures didn’t come through.",
  settings: "Your settings didn’t come through.",
};

/** Takes the place of a page that has nothing to show. */
export function PageProblem({
  title,
  problem,
  what = "notes",
}: {
  /** What the page is called when all is well. */
  title: string;
  problem: Problem;
  what?: keyof typeof failed;
}) {
  const { me, to, refresh } = useApp();

  if (problem === "signed-out") return <SignedOut />;
  if (problem === "not-found") {
    const isPerson = what === "people";
    return (
      <>
        <PageHeader
          title={isPerson ? "There’s nobody here." : "There’s no note here."}
          detail={
            isPerson
              ? `They may have left ${me.place.name}.`
              : "It may have been thrown away. Those stay for 30 days."
          }
        />
        <div className="px-4 md:px-8">
          <SiteLink
            href={to(
              isPerson
                ? "/people"
                : getNotesPath({
                    status: "thrown-away",
                    sort: "-written",
                    page: 1,
                  }),
            )}
            className={getButtonClass({ className: "max-md:h-11" })}
          >
            {isPerson ? "Who’s on" : "Look there"}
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
          title={`${title} isn’t open to you.`}
          detail={`${getFirstName(owner.name)} decides who sees it.`}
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
      loadingLabel="Trying again"
      onClick={() => startTrying(onRetry)}
    >
      Try again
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
        Nothing was changed.
      </Alert>
    </div>
  );
}

/** The code broke. Only app/(app)/error.tsx shows this. */
export function PageBroke({ onRetry }: { onRetry: () => void }) {
  const { to } = useApp();
  const [first] = app.menu.items;
  return (
    <>
      <PageHeader title="This page fell over." detail="The others are fine." />
      <div className="flex flex-wrap gap-2 px-4 md:px-8">
        <TryAgain onRetry={onRetry} />
        <SiteLink
          href={to(first.href)}
          className={getButtonClass({
            variant: "outline",
            className: "max-md:h-11",
          })}
        >
          {first.label}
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
      <Failed title={failed.notes} onRetry={() => router.refresh()} />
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
        title={
          isOpen ? "Nobody checks who opens this yet." : "You’re signed out."
        }
        description={
          isOpen
            ? "So it shows nothing. Connect a login service and set signIn in lib/setup.ts."
            : undefined
        }
        action={
          setup.signIn === "own" && (
            <SiteLink href="/sign-in" className={getButtonClass()}>
              Sign in
            </SiteLink>
          )
        }
      />
    </div>
  );
}

/** For an address that no page has. It doesn't know who is there. */
export function NothingHere() {
  const [first] = app.menu.items;
  return (
    <main className="grid min-h-[80svh] place-items-center">
      <EmptyState
        headingLevel={1}
        title="There’s nothing at this address."
        action={
          <SiteLink
            href={first.href}
            className={getButtonClass({ className: "max-md:h-11" })}
          >
            {first.label}
          </SiteLink>
        }
      />
    </main>
  );
}
