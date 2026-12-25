import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Notice Bar",
  description:
    "One line at the very top: closed on Monday, order before noon. Once it is closed, it stays closed until the words change.",
  category: "Sections",
  subCategory: "Header",
  tags: [
    "notice bar",
    "announcement bar",
    "banner",
    "holiday notice",
    "opening hours notice",
    "site message",
  ],
  whenToUse: [
    "Something that is true for a few days and changes what people do: a holiday, a deadline, a flood on the road.",
    "Above the header, on every page.",
  ],
  whenNotToUse: [
    "Something that just happened in an app. Use Alert or Toast.",
    "A message that is always there. Put it in the header or on the page.",
  ],
  notes: [
    "A closed bar is hidden before the page is painted, so the page doesn’t jump. That takes a line of script in the page: pass a nonce if your site has a content security policy.",
    "New words show again to everyone who closed the old ones.",
    "Keep it to one line on a phone: about 45 letters with the link.",
    "The business is made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    tone: {
      type: "select",
      label: "Colour",
      values: ["dark", "muted", "primary"],
      default: "dark",
    },
    message: {
      type: "select",
      label: "Message",
      values: ["holiday", "orders", "road"],
      default: "holiday",
    },
    closable: { type: "switch", label: "Can be closed", default: true },
  },
});
