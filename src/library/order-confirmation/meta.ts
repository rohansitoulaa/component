import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Order Confirmation",
  description:
    "The page after paying. A string goes round the parcel and ties itself, then each day says what happens to it.",
  category: "Sections",
  subCategory: "Ecommerce",
  tags: [
    "order confirmation",
    "thank you page",
    "order confirmed",
    "order status",
    "delivery status",
    "receipt",
    "online store",
  ],
  whenToUse: [
    "Right after paying, and at the link in the receipt that people open again.",
  ],
  whenNotToUse: [
    "A map that follows the van. Link to the carrier’s own page for that.",
  ],
  notes: [
    "Your page writes the days, as only you know them. Give every step one.",
    "Turn drawString off when someone opens the page again. The string is tied by then.",
    "Print or save opens the browser’s print window. On paper it is always light, with the address in place of the parcel and without the buttons. Hide your own header there too.",
    "Put an OrderSummary with editable off in it to show what was bought.",
    "The business, people and prices are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    status: {
      type: "select",
      label: "Status",
      values: ["on its way", "delivered", "late", "unpaid", "cancelled"],
      default: "on its way",
    },
    drawString: {
      type: "switch",
      label: "Tie the string",
      default: true,
    },
    showParcel: {
      type: "switch",
      label: "Parcel",
      default: true,
    },
  },
});
