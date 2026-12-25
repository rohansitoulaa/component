"use client";

import { useState } from "react";
import { OrderSummary, type OrderSummaryItem } from "./order-summary";

type Bill = {
  items: OrderSummaryItem[];
  lines: { label: string; amount: number }[];
  total: number;
  tax: string;
  code?: string;
};

export function Summary({ start }: { start: Bill }) {
  const [bill, setBill] = useState(start);

  async function tryCode(code: string) {
    const response = await fetch("/api/bag/code", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    // 422 says what's wrong with it: { text, suggestion }.
    if (response.status === 422) return response.json();
    if (!response.ok) throw new Error(`No answer: ${response.status}`);
    setBill(await response.json());
  }

  return (
    <OrderSummary
      items={bill.items}
      lines={bill.lines}
      total={bill.total}
      taxNote={`${bill.tax} of that is VAT.`}
      onCode={tryCode}
      code={bill.code}
    />
  );
}
