"use client";

import { useRef, useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import { ConfirmDialog } from "./confirm-dialog";
import type meta from "./meta";

const wait = (time: number) =>
  new Promise((resolve) => setTimeout(resolve, time));

export default function Demo(props: DemoProps<typeof meta>) {
  const [photos, setPhotos] = useState(214);
  const count = useRef<HTMLParagraphElement>(null);

  return (
    <div className="flex w-full max-w-xs items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="font-medium">Lisbon, with everyone</p>
        <p
          ref={count}
          tabIndex={-1}
          className="text-sm text-muted-foreground tabular-nums outline-none"
        >
          {photos} photos, 3 picked
        </p>
      </div>
      <ConfirmDialog
        {...props}
        trigger={<Button variant="outline">Delete</Button>}
        title="Delete 3 photos?"
        description="They also go from the phones of the 5 people in this album. Nobody can bring them back."
        confirmLabel="Delete 3 photos"
        cancelLabel="Keep them"
        finalFocus={count}
        onConfirm={async () => {
          await wait(900);
          setPhotos(photos - 3);
        }}
      />
    </div>
  );
}
