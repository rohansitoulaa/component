import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Skeleton",
  description:
    "Grey shapes that stand in for content on its way. They take their size from the content, so nothing moves when it comes.",
  category: "Status",
  tags: [
    "skeleton",
    "skeleton loader",
    "loading placeholder",
    "placeholder",
    "shimmer",
    "content loader",
    "ghost",
    "grey boxes",
    "loading state",
  ],
  whenToUse: [
    "A page or card whose shape is known before its content is there.",
    "Waits of about half a second to a few seconds.",
  ],
  whenNotToUse: [
    "Nobody knows what will come, or how much. Use Loader.",
    "A table. Table shows its own grey rows.",
    "Work that takes longer and can be counted. Use Progress Bar.",
  ],
  notes: [
    "Put it around the text, inside the heading or paragraph, and give it something of the usual length to hold. The grey bars then wrap as the text would.",
    "The same length gives the same size. When the real text needs one more line, that line still has to go somewhere.",
    "Around a picture or a button, use shape block. What is inside can't be pressed or read out while it loads.",
    "Without children it is a plain shape: size it with className, or pass lines to stand in for text.",
    "Set aria-busy on the part of the page that loads, and label on one of its shapes.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    loading: { type: "switch", label: "Loading", default: true },
  },
});
