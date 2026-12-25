"use client";

import { useState } from "react";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { NotificationCard, type Notification } from "./notification-card";

function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

const messages: Notification[] = [
  {
    id: "visit",
    title: "The Hallam visit moved",
    body: "Thursday at 9. Same gate, mind the dog.",
    time: "2 min",
    icon: <Icon path="M4 6h16v14H4zM4 10.5h16M8 3.5V8M16 3.5V8" />,
  },
  {
    id: "paid",
    title: "Invoice 208 was paid",
    body: "$640 from Harbour Cafe.",
    time: "1 hr",
    icon: <Icon path="M6 3h12v18l-3-2-3 2-3-2-3 2zM9.5 8h5M9.5 12h5" />,
  },
  {
    id: "rain",
    title: "Rain after three",
    body: "Two of today's jobs are outdoors.",
    time: "3 hr",
    icon: (
      <Icon path="M7 15a4 4 0 0 1 .4-8A5.5 5.5 0 0 1 18 8.5a3.3 3.3 0 0 1-.5 6.5zM8.5 18l-1 2.5M12.5 18l-1 2.5M16.5 18l-1 2.5" />
    ),
  },
  {
    id: "photos",
    title: "Twelve photos of the barn roof",
    body: "Tom took them from the ladder.",
    time: "8 hr",
    icon: (
      <Icon path="M4 7.5h4L9.5 5h5L16 7.5h4V19H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
    ),
  },
];

export default function Demo(props: DemoProps<typeof meta>) {
  const [items, setItems] = useState(messages);

  return (
    // Leaves room for the messages to spread out.
    <div className="flex min-h-120 sm:min-h-104 w-full max-w-md flex-col items-start gap-3">
      <NotificationCard
        {...props}
        title="Today"
        items={items}
        onDismiss={(ids) =>
          setItems((all) => all.filter(({ id }) => !ids.includes(id)))
        }
      />
      {items.length === 0 && (
        <button
          type="button"
          onClick={() => setItems(messages)}
          className="min-h-11 cursor-pointer rounded-lg border border-input bg-card px-4 text-sm font-semibold whitespace-nowrap text-card-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Bring them back
        </button>
      )}
    </div>
  );
}
