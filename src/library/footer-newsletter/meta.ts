import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Newsletter Footer",
  description:
    "A footer that shows the last letter before it asks for an email, so people know what they'd be getting.",
  category: "Sections",
  subCategory: "Footer",
  tags: [
    "footer",
    "newsletter",
    "email signup",
    "subscribe",
    "mailing list",
    "letter",
    "contact details",
    "hotel",
  ],
  whenToUse: [
    "A business that writes to people regularly and has a letter worth showing.",
    "The end of a page with a handful of links and one address.",
  ],
  whenNotToUse: [
    "No letters yet. Use a footer without a field.",
    "Many pages to link. Use a footer with columns.",
  ],
  notes: [
    "Give it an action, a URL that takes a POST, and the form also works without scripts.",
    "Show the real last letter and change it when the next one goes out.",
    "The address stays in the field when sending fails. The answer takes the field's place when it works.",
    "This checks the address for typing slips only. Send a message to confirm it before adding anyone to a list.",
    "Set trap for a hidden field against bots. When it has something in it, send nothing and answer as if it failed, because a browser can fill it in too.",
    "The business, people and letter are made up.",
  ],
  version: "1.2.0",
  added: "2026-12-25",
  updated: "2026-12-26",
  preview: "page",
  options: {
    letter: { type: "switch", label: "Last letter", default: true },
    photo: { type: "switch", label: "Photo on phones", default: true },
    tone: {
      type: "select",
      label: "Ground",
      values: ["dark", "muted"],
      default: "dark",
    },
  },
});
