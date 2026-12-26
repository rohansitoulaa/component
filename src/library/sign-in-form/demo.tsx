"use client";

import { Alert } from "@/library/alert/alert";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { SignInForm } from "./sign-in-form";

export default function Demo({ sending, notice }: DemoProps<typeof meta>) {
  return (
    <SignInForm
      title="Back to the kitchen"
      description="Alder Street, the night’s notes."
      notice={
        notice && (
          <Alert title="The bakery’s mail is slow tonight.">
            A link can take ten minutes.
          </Alert>
        )
      }
      onSubmit={async () => {
        await new Promise((done) => setTimeout(done, 1200));
        if (sending === "fails") throw new Error("Not sent");
      }}
    />
  );
}
