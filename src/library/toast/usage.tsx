"use client";

import { Button } from "@/library/button/button";
import { Toast, toast } from "./toast";

/** In the layout, once. */
export function Messages() {
  return <Toast position="bottom-center" />;
}

export function ArchiveInvoice({
  archive,
  restore,
}: {
  archive: () => void;
  restore: () => void;
}) {
  return (
    <Button
      variant="ghost"
      onClick={() => {
        archive();
        toast("Invoice archived", {
          action: { label: "Undo", onClick: restore },
        });
      }}
    >
      Archive
    </Button>
  );
}
