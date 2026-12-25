import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Checkout",
  description:
    "Address, delivery and card on one page. As someone types where it’s going, it’s written on the parcel’s label.",
  category: "Sections",
  subCategory: "Ecommerce",
  tags: [
    "checkout page",
    "checkout form",
    "payment page",
    "shipping address",
    "delivery options",
    "guest checkout",
    "online store",
  ],
  whenToUse: [
    "A shop that sends things, where one page is enough for the address, the post and the card.",
  ],
  whenNotToUse: [
    "Downloads and subscriptions. Without an address there is nothing to write on the label.",
    "A single tap to pay. Your payment service has a button for that.",
  ],
  notes: [
    "Give it an action, a URL that takes a POST, and the form also works without scripts. Show the real sum on your next page before you take it, as the button can’t follow another way to send it.",
    "payment is an open slot for your payment service’s own fields. The section never sees a card number, so don’t put a field for one there yourself.",
    "The card fields in the demo are a drawing. Nothing can be typed in them.",
    "Prices are whole numbers in the smallest unit of the currency, so 2600 is £26.",
    "onPay gets a key that stays the same until you answer that nothing was taken. Let your server take one payment for each key, then nobody pays twice.",
    "Return a problem from onPay when the bank refuses, the address isn’t found or a price has changed. Throw when you can’t tell what happened. Everything typed stays in every case.",
    "Work out the total again on your server and compare it with the one onPay gets.",
    "The three headings share a level. Give the page its own h1, or set headingLevel to 1.",
    "The pots in the demo are by Tom Crew, on Unsplash. A real shop shows its own.",
    "The business, people and prices are made up.",
  ],
  version: "1.1.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    showLabel: {
      type: "switch",
      label: "Parcel label",
      default: true,
    },
    defaultValues: {
      type: "switch",
      label: "Filled in",
      default: true,
    },
    onPay: {
      type: "select",
      label: "Paying",
      values: [
        "works",
        "bank says no",
        "price goes up",
        "mug sells out",
        "address not found",
        "no answer",
      ],
      default: "works",
    },
  },
});
