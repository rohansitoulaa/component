"use client";

import { useState } from "react";
import { Board, type BoardCard } from "./board";

const columns = [
  { id: "asked", name: "Asked" },
  { id: "booked", name: "Booked" },
  { id: "done", name: "Done", effect: "The customer gets a text" },
];

/** `jobs` come from your server, in their order. */
export default function Jobs({ jobs = [] }: { jobs?: BoardCard[] }) {
  const [cards, setCards] = useState(jobs);
  return (
    <Board
      title="Jobs"
      columns={columns}
      cards={cards}
      onMove={async (id, to, index) => {
        const answer = await fetch(`/api/jobs/${id}/place`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ to, index }),
        });
        // Such as { refused: "There’s no date yet." }
        if (answer.status === 409) return answer.json();
        if (!answer.ok) return { refused: "" };
        setCards(await answer.json());
      }}
      onCheck={async () => {
        const answer = await fetch("/api/jobs");
        if (!answer.ok) throw new Error("No answer");
        setCards(await answer.json());
      }}
    />
  );
}
