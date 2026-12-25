"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AppSidebar } from "./app-sidebar";

export function AppShell({
  unread,
  children,
}: {
  unread: number;
  children: ReactNode;
}) {
  const path = usePathname();

  return (
    <AppSidebar
      brand={{ name: "Alder Street", href: "/" }}
      linkComponent={Link}
      groups={[
        {
          items: [
            {
              label: "Last night",
              href: "/notes",
              icon: <NoteIcon />,
              count: unread,
              countLabel: "not read",
              current: path === "/notes",
            },
            {
              label: "Who’s on",
              href: "/people",
              icon: <NoteIcon />,
              current: path === "/people",
            },
          ],
        },
      ]}
    >
      {children}
    </AppSidebar>
  );
}

function NoteIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor">
      <path d="M4 3h9l3 3v11H4zM7 8h6M7 11h6" />
    </svg>
  );
}
