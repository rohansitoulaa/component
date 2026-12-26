"use client";

import { useState } from "react";
import { SortableList } from "./sortable-list";

const people = [
  { id: "hattie", name: "Hattie", detail: "Mobile" },
  { id: "wilf", name: "Wilf", detail: "Mobile" },
  { id: "tariq", name: "Tariq", detail: "Van" },
];

export default function Example() {
  const [items, setItems] = useState(people);
  return (
    <SortableList
      label="Who the phone tries first"
      items={items}
      after="If nobody picks up, the assistant answers after 20 seconds."
      onOrderChange={async (ids) => {
        const answer = await fetch("/api/call-order", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(ids),
        });
        if (!answer.ok) return { refused: "" };
        setItems(ids.map((id) => people.find((each) => each.id === id)!));
      }}
    />
  );
}
