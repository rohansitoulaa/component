import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Password Field",
  description:
    "The eye button turns the dots into characters one after another. A checklist can tick itself off as you type.",
  category: "Inputs",
  tags: [
    "password",
    "sign in",
    "sign up",
    "login",
    "log in",
    "register",
    "account",
    "show password",
    "hide password",
    "eye",
    "reveal",
    "strength",
    "requirements",
    "form",
  ],
  whenToUse: [
    "Signing in, signing up and changing a password.",
    "New passwords that have to meet a few rules, with rules set.",
  ],
  whenNotToUse: ["Codes sent by text or email. Use Code Input."],
  notes: [
    "The checklist only shows what's missing. Check the password again before you save it.",
    "It asks password managers for a saved password, or for a new one when rules are set. Override that with autoComplete.",
    "Sending the form hides the password again.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
});
