"use client";

import { useState, type FormEvent } from "react";
import { TextField } from "./text-field";

export function InviteForm({
  onInvite,
}: {
  onInvite: (email: string) => void;
}) {
  const [error, setError] = useState<string>();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email"));
    if (!email.includes("@")) return setError("Enter an email address");
    setError(undefined);
    onInvite(email);
  }

  return (
    <form noValidate onSubmit={submit}>
      <TextField
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        required
        error={error}
      />
      <button>Invite</button>
    </form>
  );
}
