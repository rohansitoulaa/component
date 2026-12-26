"use client";

import { Alert } from "@/library/alert/alert";
import { SignInForm } from "@/library/sign-in-form/sign-in-form";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { app } from "../../lib/app";
import type { Result } from "../../lib/data/types";
import { setup } from "../../lib/setup";
import { ExampleBar } from "./example-bar";
import { linkClass } from "./styles";

const isExample = setup.data === "example";
const nobody = "Nobody checks this yet.";
const why = isExample
  ? "Anybody with this address can open the example."
  : "Connect a login service, and set signIn in lib/setup.ts.";

/** The only page without the frame. As long as there is no login service it
    says so, and it never lets anybody in. */
export function SignInPage({
  base = "",
  sendLink,
}: {
  base?: string;
  /** Only asked with a login service. */
  sendLink: (email: string) => Promise<Result<void>>;
}) {
  const hasLogin = setup.signIn === "own";
  return (
    <>
      <ExampleBar />
      <main className="md:pt-16">
        <SignInForm
          title={app.name}
          notice={
            !hasLogin && (
              <Alert tone="warning" title={nobody}>
                {why}
              </Alert>
            )
          }
          onSubmit={async (email) => {
            if (!hasLogin) return `${nobody} ${why}`;
            const result = await sendLink(email);
            if (!result.ok) throw new Error(result.problem);
          }}
        >
          {isExample && (
            <SiteLink
              href={`${base}${app.menu.items[0].href}`}
              className={linkClass}
            >
              Open the example
            </SiteLink>
          )}
        </SignInForm>
      </main>
    </>
  );
}
