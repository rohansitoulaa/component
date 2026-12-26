"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BottomBar } from "./bottom-bar";

export function PhoneMenu({
  icons,
  unread,
}: {
  icons: Record<"today" | "list" | "write" | "people" | "settings", ReactNode>;
  unread: number;
}) {
  const path = usePathname();
  const toItem = (href: string, label: string, icon: ReactNode) => ({
    href,
    label,
    icon,
    current: path === href,
  });
  return (
    <BottomBar
      linkComponent={Link}
      items={[
        {
          ...toItem("/today", "Last night", icons.today),
          count: unread,
          countLabel: "not read",
        },
        toItem("/notes", "All notes", icons.list),
        {
          ...toItem("/notes/new", "Leave a note", icons.write),
          isAction: true,
        },
        toItem("/people", "Who’s on", icons.people),
      ]}
      moreItems={[toItem("/settings", "Settings", icons.settings)]}
    />
  );
}
