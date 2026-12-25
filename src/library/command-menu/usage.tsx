"use client";

import Link from "next/link";
import { Button } from "@/library/button/button";
import { CommandMenu } from "./command-menu";

export function AppSearch({ signOut }: { signOut: () => void }) {
  return (
    <CommandMenu
      trigger={<Button variant="ghost">Search</Button>}
      linkComponent={Link}
      recentKey="app-search"
      items={[
        { id: "home", group: "Go to", label: "Dashboard", href: "/" },
        { id: "bills", group: "Go to", label: "Invoices", href: "/invoices" },
        {
          id: "sign-out",
          group: "Account",
          label: "Sign out",
          keywords: ["logout", "leave"],
          onSelect: signOut,
        },
      ]}
    />
  );
}
