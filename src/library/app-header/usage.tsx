"use client";

import Link from "next/link";
import { AppHeader } from "./app-header";

export function NotePageHeader({
  user,
  note,
  signOut,
}: {
  user: { name: string; email: string };
  note: { id: string; title: string };
  signOut: () => void;
}) {
  return (
    <AppHeader
      title={note.title}
      linkComponent={Link}
      breadcrumbs={[
        { label: "Last night", href: "/notes" },
        { label: note.title, href: `/notes/${note.id}` },
      ]}
      searchRecentKey="notes-search"
      searchItems={[
        { id: "notes", label: "Last night", href: "/notes" },
        { id: "people", label: "Who’s on", href: "/people" },
      ]}
      account={{
        name: user.name,
        detail: user.email,
        items: [
          { label: "Settings", href: "/settings" },
          { group: [{ label: "Sign out", onSelect: signOut }] },
        ],
      }}
    />
  );
}
