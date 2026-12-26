import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Sign In Form",
  description:
    "One field, one button. It sends a link to an email address, and there is a place for a sentence above it.",
  category: "Sections",
  subCategory: "App",
  tags: [
    "sign in form",
    "login form",
    "login page",
    "log in",
    "magic link",
    "passwordless",
    "authentication",
    "sign in",
  ],
  whenToUse: [
    "The page in front of an app, with a login service that sends links.",
  ],
  whenNotToUse: [
    "A password. This form has no field for one, see Password Field.",
    "Before there is a login service, unless notice says so.",
  ],
  notes: [
    "It signs nobody in. onSubmit hands the address to your login service, and the pages behind it have to check for themselves.",
    "Say the same whether an address is known or not, here and in how long the answer takes. Otherwise anybody can try out who is a customer.",
    "Say how long the link works in sentText only if your service does it that way.",
    "Limit on the server how often one address and one visitor can ask.",
    "Give it an action, a URL that takes a POST, and the form also works without scripts. The address never stands in the page's own.",
    "The kitchen in the demo is made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    sending: {
      type: "select",
      label: "Sending",
      values: ["works", "fails"],
      default: "works",
    },
    notice: { type: "switch", label: "Notice", default: false },
  },
});
