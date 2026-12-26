"use client";

import { RoadList } from "@/library/road-list/road-list";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { StaySearch } from "./stay-search";

export default function Demo({ filled, folded, dogs }: DemoProps<typeof meta>) {
  return (
    <div className="min-h-svh w-full bg-background">
      <div className="px-4 pt-8 md:px-8 xl:px-20">
        <StaySearch
          key={String(filled)}
          className="mx-auto max-w-7xl"
          value={
            filled
              ? { arrive: "2027-06-11", leave: "2027-06-14", adults: 4 }
              : undefined
          }
          folded={folded}
          maxDogs={dogs ? 2 : 0}
          maxPeople={12}
          minDate="2027-05-20"
          // As long as a real search might take.
          onSearch={() => new Promise((done) => setTimeout(done, 700))}
        />
      </div>
      {filled && (
        <RoadList
          size="small"
          className="md:py-12 xl:py-12"
          title="Three take four of you"
          items={[
            {
              id: "smithy",
              at: 6,
              name: "The Smithy",
              text: "The floor slopes a hand’s width to the door.",
              price: 367_00,
              priceDetail: "3 nights, everything in",
            },
            {
              id: "tooth",
              at: 21,
              name: "Under the Tooth",
              text: "The sun is gone from the garden by five.",
              price: 543_00,
              priceDetail: "3 nights, everything in",
            },
            {
              id: "last-stop",
              at: 34,
              name: "Last Stop",
              text: "The bus turns round under the window.",
              price: 411_00,
              priceDetail: "3 nights, everything in",
            },
          ]}
        />
      )}
    </div>
  );
}
