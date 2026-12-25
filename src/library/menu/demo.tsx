"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import { Menu } from "./menu";
import type meta from "./meta";

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

const albums = ["Lisbon", "The old flat", "Dogs we met"];

export default function Demo(props: DemoProps<typeof meta>) {
  const [last, setLast] = useState("Taken on the ferry, 7:12");

  return (
    <div className="flex w-full max-w-xs items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="font-medium">IMG_2204.jpg</p>
        <p className="text-sm text-muted-foreground">{last}</p>
      </div>
      <Menu
        {...props}
        trigger={<Button variant="outline">Photo</Button>}
        items={[
          {
            group: [
              {
                label: "Copy photo",
                shortcut: "Ctrl C",
                icon: (
                  <Icon d="M13 7V4.5A1.5 1.5 0 0 0 11.5 3h-7A1.5 1.5 0 0 0 3 4.5v7A1.5 1.5 0 0 0 4.5 13H7m1.5-6h7A1.5 1.5 0 0 1 17 8.5v7a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 15.5v-7A1.5 1.5 0 0 1 8.5 7Z" />
                ),
                onSelect: () => setLast("Copied"),
              },
              {
                label: "Add to album",
                icon: (
                  <Icon d="M3 5.5A1.5 1.5 0 0 1 4.5 4h3L9.5 6h6A1.5 1.5 0 0 1 17 7.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14.5v-9Z" />
                ),
                items: albums.map((album) => ({
                  label: album,
                  onSelect: () => setLast(`In ${album}`),
                })),
              },
              {
                label: "Order a print",
                icon: (
                  <Icon d="M6 7V3h8v4M6 14H4.5A1.5 1.5 0 0 1 3 12.5v-4A1.5 1.5 0 0 1 4.5 7h11A1.5 1.5 0 0 1 17 8.5v4a1.5 1.5 0 0 1-1.5 1.5H14m-8-2.5h8V17H6v-5.5Z" />
                ),
                disabled: true,
              },
            ],
          },
          {
            label: "Move to trash",
            destructive: true,
            icon: (
              <Icon d="M3.5 5.5h13M8 5.5v-2h4v2m-7 0 .7 10a1.5 1.5 0 0 0 1.5 1.4h5.6a1.5 1.5 0 0 0 1.5-1.4l.7-10M8.5 9v4.5m3-4.5v4.5" />
            ),
            onSelect: () => setLast("In the trash for 30 days"),
          },
        ]}
      />
    </div>
  );
}
