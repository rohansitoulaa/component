"use client";

import { useState } from "react";
import { Badge } from "@/library/badge/badge";
import { Button } from "@/library/button/button";
import { EmptyState } from "@/library/empty-state/empty-state";
import { Menu } from "@/library/menu/menu";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Table } from "./table";

type Repair = {
  ticket: string;
  bike: string;
  owner: string;
  stage: "Waiting for parts" | "On the stand" | "Ready to collect";
  hours: number;
  price: number;
};

const repairs: Repair[] = [
  {
    ticket: "R-318",
    bike: "Green Peugeot",
    owner: "Odile Marchetti",
    stage: "On the stand",
    hours: 2.5,
    price: 148,
  },
  {
    ticket: "R-321",
    bike: "Cargo bike with the dog seat",
    owner: "Tobias Lindqvist",
    stage: "Waiting for parts",
    hours: 4,
    price: 1265.5,
  },
  {
    ticket: "R-322",
    bike: "Red Brompton",
    owner: "Priya Raman",
    stage: "Ready to collect",
    hours: 0.75,
    price: 39,
  },
  {
    ticket: "R-325",
    bike: "Milk round tandem",
    owner: "Hanne and Jo Vos",
    stage: "On the stand",
    hours: 6.25,
    price: 412,
  },
  {
    ticket: "R-326",
    bike: "School run Gazelle",
    owner: "Femi Adeyemi",
    stage: "Ready to collect",
    hours: 1.25,
    price: 86.5,
  },
];

const tones = {
  "Waiting for parts": "warning",
  "On the stand": "neutral",
  "Ready to collect": "success",
} as const;

const euros = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "EUR",
});

export default function Demo({ state, ...props }: DemoProps<typeof meta>) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [collected, setCollected] = useState<string[]>([]);
  const [fixed, setFixed] = useState(false);
  const rows = repairs.filter(({ ticket }) => !collected.includes(ticket));

  return (
    <Table
      {...props}
      className="max-w-4xl"
      label="Bikes in the workshop"
      columns={[
        { key: "bike", header: "Bike", sortBy: true, width: "9rem" },
        { key: "owner", header: "Owner", sortBy: true, width: "10rem" },
        {
          key: "stage",
          header: "Stage",
          sortBy: true,
          width: "11rem",
          cell: ({ stage }) => <Badge tone={tones[stage]}>{stage}</Badge>,
        },
        {
          key: "hours",
          header: "Hours",
          sortBy: true,
          numeric: true,
          width: "6rem",
          cell: ({ hours }) => hours.toFixed(2),
        },
        {
          key: "price",
          header: "Price",
          sortBy: true,
          numeric: true,
          width: "7rem",
          cell: ({ price }) => euros.format(price),
        },
      ]}
      // After a failure, trying again brings the rows back.
      state={state === "error" && fixed ? "ready" : state}
      rows={state === "loading" || state === "empty" ? [] : rows}
      getRowId={({ ticket }) => ticket}
      getRowLabel={({ bike }) => bike}
      selected={chosen}
      onSelectedChange={setChosen}
      chosenActions={(tickets) => (
        <>
          <Button size="sm" variant="ghost" className="pointer-coarse:h-11">
            Print
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="pointer-coarse:h-11"
            onClick={() => {
              setCollected((all) => [...all, ...tickets]);
              setChosen([]);
            }}
          >
            Collected
          </Button>
        </>
      )}
      rowAction={({ ticket, bike }) => (
        <Menu
          align="end"
          trigger={
            <Button size="sm" variant="ghost" aria-label={`More for ${bike}`}>
              <svg
                aria-hidden
                viewBox="0 0 20 20"
                fill="currentColor"
                className="size-5"
              >
                <circle cx="4.5" cy="10" r="1.5" />
                <circle cx="10" cy="10" r="1.5" />
                <circle cx="15.5" cy="10" r="1.5" />
              </svg>
            </Button>
          }
          items={[
            { label: "Print the ticket" },
            {
              label: "Collected",
              onSelect: () => {
                setCollected((all) => [...all, ticket]);
                setChosen((all) => all.filter((each) => each !== ticket));
              },
            },
          ]}
        />
      )}
      empty={
        <EmptyState
          size="sm"
          title="Write a ticket for the next bike"
          description="It takes a name, a phone number and what rattles."
          action={
            <Button onClick={() => setCollected([])}>Write a ticket</Button>
          }
        />
      }
      error="The list of repairs didn't load. The tickets are safe."
      onRetry={() => setFixed(true)}
    />
  );
}
