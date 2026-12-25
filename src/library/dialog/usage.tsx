"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import { Dialog } from "./dialog";

export function RenameTrip({
  name,
  save,
}: {
  name: string;
  save: (data: FormData) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="outline">Rename</Button>}
      title="Rename this trip"
      actions={
        <>
          <Button variant="ghost" data-close>
            Keep the old name
          </Button>
          <Button type="submit" form="rename">
            Save the name
          </Button>
        </>
      }
    >
      <form
        id="rename"
        action={async (data) => {
          await save(data);
          setOpen(false);
        }}
      >
        <label htmlFor="trip">Name</label>
        <input id="trip" name="trip" defaultValue={name} data-autofocus />
      </form>
    </Dialog>
  );
}
