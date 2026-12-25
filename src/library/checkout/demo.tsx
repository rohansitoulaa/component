"use client";

import Image from "next/image";
import { useState } from "react";
import { photo } from "@/lib/photos";
import { cart, getTotals, nextDay, order } from "@/lib/shop";
import type { DemoProps } from "@/registry/define";
import { Checkout, type CheckoutProblem } from "./checkout";
import type meta from "./meta";

const nextMorning = {
  value: "next-day",
  label: "Tomorrow before one",
  detail: "If you pay by three today.",
  price: nextDay,
};

function Till({ showLabel, defaultValues, onPay }: DemoProps<typeof meta>) {
  const [lines, setLines] = useState(() =>
    cart.map((line) => ({ ...line, was: line.price, wanted: line.quantity })),
  );
  const [country, setCountry] = useState(order.country);

  /** Each thing that can go wrong goes wrong once. Then it works. */
  const [tried, setTried] = useState(false);
  async function answer(): Promise<CheckoutProblem | void> {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    if (tried || onPay === "works") return;
    setTried(true);
    if (onPay === "bank says no") return { problem: "refused" };
    if (onPay === "address not found") {
      return {
        problem: "address",
        text: "The post can’t find that one. Is it 14 or 41 Lower Lane?",
        streets: ["14 Lower Lane", "41 Lower Lane"],
      };
    }
    if (onPay === "no answer") throw new Error("No answer");
    setLines((all) =>
      all.map((line) => {
        if (onPay === "price goes up") {
          return line.id === "mug" ? { ...line, price: 3000 } : line;
        }
        return line.id === "mug" ? { ...line, quantity: 0 } : line;
      }),
    );
    return { problem: "changed" };
  }

  return (
    <Checkout
      items={lines.map(({ photo: name, focus, ...line }) => ({
        ...line,
        image: (
          <Image
            src={photo(name, 400)}
            alt=""
            fill
            sizes="4rem"
            style={{ objectPosition: focus }}
          />
        ),
      }))}
      deliveries={[
        {
          value: "post",
          label: "Thursday’s post",
          detail: "With you on Friday or Saturday.",
          price: getTotals(lines).post,
        },
        // The van doesn't cross the sea.
        ...(country === "GB" ? [nextMorning] : []),
      ]}
      taxRate={0.2}
      countries={[
        { value: "GB", label: "United Kingdom" },
        { value: "IM", label: "Isle of Man" },
      ]}
      onCountryChange={setCountry}
      showLabel={showLabel}
      defaultValues={defaultValues ? order : undefined}
      stamp={<Bowl />}
      payment={<CardFields />}
      onPay={answer}
      noScript="Paying needs JavaScript. Write to hello@dunnock.example and we’ll send you a bill instead."
      emptyAction={{ label: "See the bowls", href: "/shop/bowls" }}
      texts={{
        getCount: (count) => `${count} ${count === 1 ? "pot" : "pots"}`,
      }}
    />
  );
}

/** Stands where the payment service puts its own fields. Nothing here can be
    typed in. */
function CardFields() {
  return (
    <div
      role="img"
      aria-label="The payment service’s card fields go here"
      className="grid grid-cols-2 gap-4"
    >
      {["Card number", "Expires", "Security code"].map((name, index) => (
        <div key={name} className={index === 0 ? "col-span-2" : undefined}>
          <p className="mb-1.5 text-sm font-medium">{name}</p>
          <div className="flex h-11 items-center rounded-lg border border-input bg-card px-3">
            <span
              className="h-2 rounded-full bg-muted"
              style={{ width: index === 0 ? "60%" : "40%" }}
            />
          </div>
        </div>
      ))}
    </div>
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

export default function Demo(props: DemoProps<typeof meta>) {
  // Another answer or an empty form starts it over.
  return <Till key={`${props.onPay} ${props.defaultValues}`} {...props} />;
}
