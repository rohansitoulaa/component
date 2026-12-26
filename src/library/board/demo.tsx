"use client";

import { useMemo, useRef, useState } from "react";
import { jobs, stages } from "@/lib/smeech";
import type { DemoProps } from "@/registry/define";
import { Board, type BoardCard } from "./board";
import type meta from "./meta";

const wait = (time: number) =>
  new Promise((resolve) => setTimeout(resolve, time));
const amounts = new Map(jobs.map(({ id, amount }) => [id, amount ?? 0]));

const start: BoardCard[] = jobs.map(({ id, stage, name, detail, amount }) => ({
  id,
  column: stage,
  name,
  detail,
  amount: amount === undefined ? undefined : `£${amount}`,
  href: "#",
}));
const old: BoardCard[] = Array.from({ length: 198 }, (_, index) => ({
  id: `old-${index}`,
  column: "swept",
  name: `Flue ${index + 1}`,
  detail: "Last winter",
}));

function put(
  cards: readonly BoardCard[],
  id: string,
  column: string,
  at: number,
) {
  const card = cards.find((each) => each.id === id)!;
  const others = cards.filter((each) => each.id !== id);
  const next = others.filter((each) => each.column === column)[at];
  const index = next ? others.indexOf(next) : others.length;
  return others.toSpliced(index, 0, { ...card, column, movedBy: undefined });
}

export default function Demo({
  order,
  server,
  others,
  many,
  loading,
}: DemoProps<typeof meta>) {
  const [cards, setCards] = useState(start);
  /** What the server has, also when its answer got lost. */
  const saved = useRef(start);
  const shown = useMemo(() => {
    const all = others
      ? cards.map((card) =>
          card.id === "strand" && card.column === "booked"
            ? { ...card, movedBy: "Wilf moved this just now." }
            : card,
        )
      : cards;
    return many ? [...all, ...old] : all;
  }, [cards, others, many]);
  return (
    <Board
      className={many ? "h-[44rem] w-full" : "w-full"}
      title="Jobs"
      order={order}
      loading={loading}
      cards={loading ? [] : shown}
      columns={stages.map(({ id, name }) => {
        const sum = cards
          .filter((each) => each.column === id)
          .reduce((all, each) => all + (amounts.get(each.id) ?? 0), 0);
        return {
          id,
          name,
          total: sum > 0 ? `£${sum}` : undefined,
          effect:
            id === "swept" ? (card) => `${card.name} gets a text` : undefined,
        };
      })}
      onMove={async (id, to, index) => {
        await wait(900);
        if (server === "says no") return { refused: "" };
        if (id === "fell" && to === "booked")
          return { refused: "There’s no date yet." };
        // The old ones aren't kept here.
        if (!id.startsWith("old-"))
          saved.current = put(saved.current, id, to, index);
        if (server === "doesn’t answer") throw new Error("No answer");
        setCards(saved.current);
      }}
      onCheck={async () => {
        await wait(700);
        setCards(saved.current);
      }}
    />
  );
}
