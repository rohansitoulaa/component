"use client";

import { IconButton } from "@/library/icon-button/icon-button";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Tooltip } from "./tooltip";

const tools = [
  {
    label: "Turn left",
    keys: "Ctrl L",
    d: "M4 9.5a6.5 6.5 0 1 1 1.9 4.6M4 5v4.5h4.5",
  },
  {
    label: "Crop",
    keys: "C",
    d: "M6 2.5V14h11.5M2.5 6H14v11.5",
  },
  {
    label: "Mirror",
    keys: "M",
    d: "M10 3v14M7.5 6 3 14.5h4.5V6Zm5 0 4.5 8.5h-4.5V6Z",
  },
  {
    label: "Make it brighter",
    keys: "B",
    d: "M10 6.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7ZM10 2v1.5M10 16.5V18M2 10h1.5M16.5 10H18M4.3 4.3l1.1 1.1m9.2 9.2 1.1 1.1m0-11.4-1.1 1.1m-9.2 9.2-1.1 1.1",
  },
];

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <div
      role="group"
      aria-label="Edit the photo"
      className="flex gap-1 rounded-xl border border-border p-1"
    >
      {tools.map(({ label, keys, d }) => (
        <Tooltip
          key={label}
          {...props}
          content={
            <>
              {label} <span className="ml-1.5 opacity-70">{keys}</span>
            </>
          }
        >
          <IconButton label={label}>
            <svg
              aria-hidden
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={d} />
            </svg>
          </IconButton>
        </Tooltip>
      ))}
    </div>
  );
}
