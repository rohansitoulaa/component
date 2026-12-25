"use client";

import { PasswordField } from "./password-field";

const rules = [
  { label: "12 characters or more", test: (text: string) => text.length > 11 },
  { label: "A number", test: (text: string) => /\d/.test(text) },
];

export function NewPassword() {
  return (
    <PasswordField
      name="password"
      label="New password"
      required
      rules={rules}
    />
  );
}
