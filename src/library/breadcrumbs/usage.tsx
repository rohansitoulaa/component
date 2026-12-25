import Link from "next/link";
import { Breadcrumbs } from "./breadcrumbs";

type Folder = { id: string; name: string };

export function FolderPath({ folders }: { folders: Folder[] }) {
  return (
    <Breadcrumbs
      linkComponent={Link}
      items={[
        { label: "All files", href: "/files" },
        ...folders.map(({ id, name }) => ({
          label: name,
          href: `/files/${id}`,
        })),
      ]}
    />
  );
}
