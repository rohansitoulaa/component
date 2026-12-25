"use client";

import type { DemoProps } from "@/registry/define";
import { Button } from "@/library/button/button";
import type meta from "./meta";
import { NoticeBar } from "./notice-bar";

const messages = {
  holiday: {
    text: "Closed Monday, back at the wheel Tuesday.",
    link: undefined,
  },
  orders: {
    text: "Order before noon and it’s in today’s van.",
    link: { label: "What’s on the shelf", href: "/shop" },
  },
  road: {
    text: "Mill Lane is flooded.",
    link: { label: "Come in by the church", href: "/directions" },
  },
};

const storageKey = "notice-bar-demo";

export default function Demo({ message, ...props }: DemoProps<typeof meta>) {
  const { text, link } = messages[message];
  return (
    <div className="w-full">
      <NoticeBar {...props} storageKey={storageKey} link={link}>
        {text}
      </NoticeBar>
      <div className="flex min-h-64 flex-wrap items-center justify-between gap-6 bg-background px-4 py-12 text-foreground md:px-8 xl:px-20">
        <p className="max-w-[40ch] text-lg text-pretty">
          Close it and reload the page: it stays away. Pick another message and
          it is back.
        </p>
        <Button
          variant="outline"
          onClick={() => {
            localStorage.removeItem(storageKey);
            // Browsers only tell the other tabs.
            dispatchEvent(new StorageEvent("storage", { key: storageKey }));
          }}
        >
          Forget it was closed
        </Button>
      </div>
    </div>
  );
}
