"use client";

import { useRef, useState } from "react";
import { afterCallOrder, callOrder } from "@/lib/smeech";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { SortableList } from "./sortable-list";

const wait = (time: number) =>
  new Promise((resolve) => setTimeout(resolve, time));

export default function Demo({
  numbered,
  locked,
  server,
  loading,
}: DemoProps<typeof meta>) {
  const [items, setItems] = useState(callOrder);
  /** What the server has, also when its answer got lost. */
  const saved = useRef(callOrder);
  return (
    <div className="w-full max-w-md">
      <h3 className="mb-2 text-lg/7 font-semibold">
        Who the phone tries first
      </h3>
      <SortableList
        label="Who the phone tries first"
        items={
          loading
            ? []
            : items.map((item) => ({
                ...item,
                locked:
                  locked && item.id === "office"
                    ? "Always last, because it has the answerphone"
                    : undefined,
              }))
        }
        loading={loading}
        numbered={numbered}
        after={afterCallOrder}
        onOrderChange={async (ids) => {
          await wait(900);
          if (server === "says no") return { refused: "" };
          saved.current = ids.map((id) =>
            callOrder.find((each) => each.id === id)!,
          );
          if (server === "doesn’t answer") throw new Error("No answer");
          setItems(saved.current);
        }}
        onCheck={async () => {
          await wait(700);
          setItems(saved.current);
        }}
      />
    </div>
  );
}
