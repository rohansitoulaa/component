"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import { CommandMenu } from "./command-menu";
import type meta from "./meta";

const commands = [
  { id: "today", group: "Go to", label: "Today’s orders", shortcut: "G T" },
  { id: "oven", group: "Go to", label: "Oven plan", keywords: ["baking"] },
  {
    id: "staff",
    group: "Go to",
    label: "Who’s in tomorrow",
    keywords: ["rota", "shifts", "team"],
  },
  {
    id: "flour",
    group: "Go to",
    label: "Flour and stock",
    keywords: ["inventory"],
  },
  {
    id: "order",
    group: "Do",
    label: "Take an order",
    shortcut: "N",
    keywords: ["new", "add"],
  },
  { id: "sold", group: "Do", label: "Mark the rye as sold out" },
  { id: "print", group: "Do", label: "Print the bread labels" },
  {
    id: "close",
    group: "Do",
    label: "Close early today",
    keywords: ["shut", "hours"],
  },
];

export default function Demo(props: DemoProps<typeof meta>) {
  const [last, setLast] = useState("Bakery, 6:05 in the morning");

  return (
    <div className="flex flex-col items-center gap-3">
      <CommandMenu
        {...props}
        trigger={
          <Button variant="outline">
            Find anything
            <span className="font-normal text-muted-foreground pointer-coarse:hidden">
              Ctrl K
            </span>
          </Button>
        }
        label="Find a page or an action"
        placeholder="Bread, orders, people"
        items={commands.map((command) => ({
          ...command,
          onSelect: () => setLast(command.label),
        }))}
      />
      <p className="text-sm text-muted-foreground">{last}</p>
    </div>
  );
}
