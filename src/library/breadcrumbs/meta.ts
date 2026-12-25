import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Breadcrumbs",
  description:
    "The way back up from the page that is open, as links. The middle folds away when there is no room for all of it.",
  category: "Navigation",
  tags: [
    "breadcrumbs",
    "breadcrumb",
    "trail",
    "path",
    "you are here",
    "folder path",
    "back link",
  ],
  whenToUse: [
    "Pages three or more levels deep, such as folders, categories or settings.",
    "Places people reach from a search or a link, and want to look around from.",
  ],
  whenNotToUse: [
    "One level down. A link back is enough.",
    "The steps of a form or an order. Use Progress Card.",
  ],
  notes: [
    "The first and the last always show. Pressing the three dots unfolds the whole path in its place, over more lines if it has to.",
    "It measures its own box, so it also folds in a narrow panel on a wide screen.",
    "A name that is still too long is cut short, and shows in full on hover and once unfolded.",
    "With scripts off, the whole path wraps.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    separator: {
      type: "select",
      label: "Between them",
      values: ["chevron", "slash"],
      default: "chevron",
    },
  },
});
