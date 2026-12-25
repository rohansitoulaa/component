"use client";

import { useState } from "react";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Pagination } from "./pagination";

const found = [
  "One yellow glove, line 4",
  "A cello, without the bow",
  "Letters tied with string",
  "A birthday cake, still whole",
  "Left boot, size 41",
  "Umbrella with a duck's head",
];

export default function Demo({ pages, siblings }: DemoProps<typeof meta>) {
  const [page, setPage] = useState(3);
  const open = Math.min(page, pages);

  return (
    <div className="w-full max-w-3xl min-w-0">
      <p className="mb-3 text-xl font-semibold">Left on the tram</p>
      <ul className="mb-6 grid gap-2">
        {[0, 1, 2].map((index) => (
          <li key={index}>{found[(open * 3 + index) % found.length]}</li>
        ))}
      </ul>
      <Pagination
        page={open}
        pages={pages}
        siblings={siblings === "2" ? 2 : 1}
        getHref={(next) => `#page-${next}`}
        onPageChange={setPage}
      />
    </div>
  );
}
