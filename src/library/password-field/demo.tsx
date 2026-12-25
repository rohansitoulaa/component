"use client";

import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { PasswordField } from "./password-field";

const rules = [
  { label: "12 characters or more", test: (text: string) => text.length > 11 },
  { label: "A number", test: (text: string) => /\d/.test(text) },
  { label: "A capital letter", test: (text: string) => /\p{Lu}/u.test(text) },
];

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <PasswordField
      {...props}
      label="New password"
      defaultValue="Saffron kite"
      rules={rules}
      className="max-w-xs"
    />
  );
}
