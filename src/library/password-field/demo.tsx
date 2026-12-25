"use client";

import { PasswordField } from "./password-field";

const rules = [
  { label: "12 characters or more", test: (text: string) => text.length > 11 },
  { label: "A number", test: (text: string) => /\d/.test(text) },
  { label: "A capital letter", test: (text: string) => /\p{Lu}/u.test(text) },
];

export default function Demo() {
  return (
    <PasswordField
      label="New password"
      defaultValue="Saffron kite"
      rules={rules}
      className="max-w-xs"
    />
  );
}
