"use client";

import { SettingsForm } from "./settings-form";

export function AccountSettings({
  user,
}: {
  user: { name: string; email: string };
}) {
  return (
    <SettingsForm
      title="Your account"
      groups={[
        {
          id: "you",
          title: "You",
          fields: [
            {
              name: "name",
              label: "Name",
              value: user.name,
              required: "We need something to call you.",
              autoComplete: "name",
            },
            {
              name: "email",
              label: "Email",
              type: "email",
              value: user.email,
              required: "Without it you can’t sign in.",
              autoComplete: "email",
            },
          ],
        },
      ]}
      onSave={async (group, values) => {
        const response = await fetch(`/api/settings/${group}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
          signal: AbortSignal.timeout(15_000),
        });
        // Such as { email: "Somebody has that one already." }
        if (response.status === 422) return response.json();
        if (!response.ok) throw new Error("Not saved");
      }}
    />
  );
}
