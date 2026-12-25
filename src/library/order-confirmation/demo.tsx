"use client";

import { cart, getTotals, order } from "@/lib/shop";
import { OrderSummary } from "@/library/order-summary/order-summary";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import {
  OrderConfirmation,
  type OrderConfirmationProps,
} from "./order-confirmation";

const { total, vat, post } = getTotals(cart);
const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;
const firstName = order.name.split(" ")[0];

const wrap = { day: "Wednesday", text: "we wrap six pots in too much paper." };
const van = { day: "Thursday", text: "the van comes at three." };
const track = { label: "Track the parcel", href: "/orders/2417/track" };
const write = { label: "Write to us", href: "/contact" };

const stories: Record<
  DemoProps<typeof meta>["status"],
  Pick<OrderConfirmationProps, "title" | "text" | "steps" | "actions">
> = {
  "on its way": {
    title: `Thank you, ${firstName}. We’re finding a box.`,
    text: `The receipt went to ${order.email}.`,
    steps: [wrap, van, { day: "Friday or Saturday", text: "it’s with you." }],
    actions: [
      track,
      {
        label: "Change the address",
        href: "/orders/2417/address",
        hint: "Until Wednesday noon",
      },
    ],
  },
  delivered: {
    title: `It’s on your step, ${firstName}.`,
    text: "Six pots, and more paper than you’ll need.",
    steps: [
      { ...wrap, text: "we wrapped six pots in too much paper.", done: true },
      { ...van, text: "the van came at three.", done: true },
      { day: "Friday", text: "it reached you at ten past eleven.", done: true },
    ],
    actions: [{ ...write, label: "Something’s broken" }],
  },
  late: {
    title: "The van broke down. New day: Monday.",
    text: `Sorry, ${firstName}. The pots are fine.`,
    steps: [
      { ...wrap, text: "we wrapped six pots in too much paper.", done: true },
      { day: "Friday", text: "another van picks them up." },
      { day: "Monday", text: "it’s with you." },
    ],
    actions: [track, write],
  },
  unpaid: {
    title: `Nearly, ${firstName}. Your bank hasn’t answered yet.`,
    text: `We’ll write to ${order.email} when it does. There’s no need to pay again.`,
    steps: [
      { day: "Today", text: "your bank says yes or no." },
      { ...wrap, text: "we wrap six pots, if it was yes." },
    ],
    actions: [write],
  },
  cancelled: {
    title: "Cancelled. Your money’s on its way back.",
    text: `${pounds(total)} goes to the card you paid with.`,
    steps: [
      { day: "Today", text: "we sent it.", done: true },
      { day: "By next Tuesday", text: "your bank shows it." },
    ],
    actions: [{ label: "See the bowls", href: "/shop/bowls" }],
  },
};

export default function Demo({
  status,
  drawString,
  showParcel,
}: DemoProps<typeof meta>) {
  return (
    <OrderConfirmation
      // Turned on again, the string goes round again.
      key={`${status} ${drawString}`}
      {...stories[status]}
      status={status}
      drawString={drawString}
      showParcel={showParcel}
      orderNumber={order.number}
      address={[order.name, order.street, order.town, order.postcode]}
      postage={post === 0 ? "Free" : pounds(post)}
      stamp={<Bowl />}
    >
      <OrderSummary
        title="What’s in the box"
        editable={false}
        items={cart}
        lines={[{ label: "Delivery", amount: post }]}
        total={total}
        taxNote={`${pounds(vat)} of that is VAT.`}
        className="p-0 md:p-0 xl:p-0"
      />
    </OrderConfirmation>
  );
}

function Bowl() {
  return (
    <svg
      viewBox="0 0 32 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 3h28c0 7-5 12-10 13v2h-8v-2C7 15 2 10 2 3Z" />
    </svg>
  );
}
