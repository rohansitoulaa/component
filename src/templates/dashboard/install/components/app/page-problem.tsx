"use client";

import { useRouter } from "next/navigation";
import { Alert } from "@/library/alert/alert";
import { Button, getButtonClass } from "@/library/button/button";
import { EmptyState } from "@/library/empty-state/empty-state";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import type { Problem } from "../../lib/data/types";
import { getNotesPath } from "../../lib/query";
import { setup } from "../../lib/setup";
import { useApp } from "./app-context";
import { PageHeader } from "./app-frame";

/** Takes the place of a page that has nothing to show. */
export function PageProblem({
  title,
  problem,
}: {
  /** What the page is called when all is well. */
  title: string;
  problem: Problem;
}) {
  const { to, refresh } = useApp();

  if (problem === "signed-out") return <SignedOut />;
  if (problem === "not-found") {
    return (
      <>
        <PageHeader
          title="There’s no note here."
          detail="It may have been thrown away. Those stay for 30 days."
        />
        <div className="px-4 md:px-8">
          <SiteLink
            href={to(
              getNotesPath({
                status: "thrown-away",
                sort: "-written",
                page: 1,
              }),
            )}
            className={getButtonClass({ className: "max-md:h-11" })}
          >
            Look there
          </SiteLink>
        </div>
      </>
    );
  }
  if (problem === "not-allowed") {
    return <PageHeader title={title} detail="This page isn’t open to you." />;
  }
  return (
    <>
      <PageHeader title={title} />
      <Failed onRetry={refresh} />
    </>
  );
}

function Failed({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="max-w-2xl px-4 md:px-8">
      <Alert
        tone="danger"
        title="The notes didn’t come through."
        action={
          <Button variant="outline" className="max-md:h-11" onClick={onRetry}>
            Try again
          </Button>
        }
      >
        Nothing was changed.
      </Alert>
    </div>
  );
}

/** Nobody knows who is there, so there isn't a menu either. */
export function NoAnswer() {
  const router = useRouter();
  return (
    <main className="mx-auto max-w-2xl py-16">
      <Failed onRetry={() => router.refresh()} />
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
      />
    </div>
  );
}
