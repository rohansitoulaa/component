"use client";

import { useState } from "react";
import { cart, code, getTotals, toCartLine } from "@/lib/shop";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { OrderSummary, type OrderSummaryCodeProblem } from "./order-summary";

const rows = [
  ...cart,
  toCartLine("cup", 3),
  toCartLine("pasta-bowl", 1),
  toCartLine("lidded-jar", 1),
  toCartLine("pourer", 1),
];
const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

function Slip({
  present: start,
  editable,
  items: count,
}: DemoProps<typeof meta>) {
  const [present, setPresent] = useState(start);
  const [note, setNote] = useState(
    "Four for you, two for whoever drops in. They go in the dishwasher.",
  );
  const [hasCode, setHasCode] = useState(false);
  const lines = rows.slice(0, count);
  const { total, vat, post } = getTotals(lines, {
    off: hasCode ? code.off : 0,
  });

  async function tryCode(
    typed: string,
  ): Promise<OrderSummaryCodeProblem | void> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const asked = typed.toUpperCase();
    if (asked === code.value) return setHasCode(true);
    if (asked === "FIRSTS") return { text: "FIRSTS ran out on 1 May." };
    // One letter short or too many.
    if (code.value.startsWith(asked) || asked.startsWith(code.value)) {
      return {
        text: `${asked} isn’t one of ours. Did you mean ${code.value}?`,
        suggestion: code.value,
      };
    }
    return { text: `${asked} isn’t one of ours.` };
  }

  return (
    <OrderSummary
      items={lines}
      lines={[
        ...(hasCode ? [{ label: code.value, amount: -code.off }] : []),
        { label: "Delivery", amount: post },
      ]}
      total={total}
      taxNote={`${pounds(vat)} of that is VAT.`}
      present={present}
      onPresentChange={setPresent}
      note={note}
      onNoteChange={setNote}
      onCode={tryCode}
      code={hasCode && `${code.value}, ${pounds(code.off)} off`}
      onCodeRemove={() => setHasCode(false)}
      editable={editable}
    />
  );
}

export default function Demo(props: DemoProps<typeof meta>) {
  return <Slip key={String(props.present)} {...props} />;
}
