"use client";

import { SignInForm } from "./sign-in-form";

export function SignIn() {
  return (
    <SignInForm
      title="Sign in"
      description="We send you a link. There is no password."
      // Takes the same field without scripts.
      action="/api/sign-in"
      onSubmit={async (email) => {
        const response = await fetch("/api/sign-in", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
          signal: AbortSignal.timeout(20_000),
        });
        if (!response.ok) throw new Error("Not sent");
      }}
      sentText="If we know that address, look in your inbox. The link works for 15 minutes."
    />
  );
}
