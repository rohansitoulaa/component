"use client";

import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { StayCost } from "./stay-cost";

const note =
  "Resi looks in the book and writes back. Nothing is booked and nothing is paid before that.";

export default function Demo({ state, deposit }: DemoProps<typeof meta>) {
  const after = deposit && "And €200 held back, returned within a week.";
  return (
    <div className="grid w-full justify-items-center bg-background px-4 py-8 md:py-12">
      {state === "can’t be had" ? (
        <StayCost
          className="max-w-100"
          title="Fri 11 to Mon 14 June, four of you"
          problem="Weir House changes hands on Saturdays until September."
          suggestion={{ label: "Take 12 to 19 June", href: "/places" }}
        />
      ) : state === "an example" ? (
        <StayCost
          className="max-w-100"
          title="Three nights in January, two of you"
          description="Only an example. It’s the cheapest stay of the year."
          lines={[
            { what: "night", count: 3, each: 62_00, amount: 186_00 },
            {
              what: "fee",
              name: "Cleaning, once",
              count: 1,
              each: 55_00,
              amount: 55_00,
            },
            {
              what: "fee",
              name: "Visitor tax",
              count: 6,
              each: 2_00,
              amount: 12_00,
            },
          ]}
          total={253_00}
          after={after}
          action={{ label: "Pick nights", href: "/places" }}
        />
      ) : (
        <StayCost
          className="max-w-100"
          title="Fri 11 to Mon 14 June, four of you"
          lines={[
            { what: "night", count: 3, each: 148_00, amount: 444_00 },
            {
              what: "fee",
              name: "Cleaning, once",
              count: 1,
              each: 75_00,
              amount: 75_00,
            },
            {
              what: "fee",
              name: "Visitor tax",
              count: 12,
              each: 2_00,
              amount: 24_00,
            },
          ]}
          total={543_00}
          after={after}
          action={{ label: "Ask for these nights", href: "/ask" }}
          note={note}
        />
      )}
    </div>
  );
}
