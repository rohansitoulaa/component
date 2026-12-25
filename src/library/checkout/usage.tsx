"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import {
  Checkout,
  type CheckoutItem,
  type CheckoutOrder,
  type CheckoutProblem,
} from "./checkout";

/** cardFields are your payment service's own, such as Stripe's or Adyen's. */
export function CheckoutPage({
  items,
  cardFields,
}: {
  items: CheckoutItem[];
  cardFields: ReactNode;
}) {
  const router = useRouter();

  async function pay(order: CheckoutOrder): Promise<CheckoutProblem | void> {
    // One payment per key. No answer in half a minute throws.
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": order.key,
      },
      body: JSON.stringify(order),
      signal: AbortSignal.timeout(30_000),
    });
    // 402 says that nothing was taken, and why.
    if (response.status === 402) return response.json();
    if (!response.ok) throw new Error(`Paying failed: ${response.status}`);
    const { number } = await response.json();
    router.push(`/orders/${number}`);
  }

  return (
    <Checkout
      items={items}
      deliveries={[
        { value: "post", label: "Thursday’s post", price: 0 },
        { value: "next-day", label: "Tomorrow before one", price: 950 },
      ]}
      taxRate={0.2}
      countries={[{ value: "GB", label: "United Kingdom" }]}
      payment={cardFields}
      onPay={pay}
      emptyAction={{ label: "See the bowls", href: "/shop/bowls" }}
    />
  );
}
