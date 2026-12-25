"use client";

import { Button } from "@/library/button/button";
import { TextField } from "@/library/text-field/text-field";
import type { DemoProps } from "@/registry/define";
import { Dialog } from "./dialog";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <Dialog
      {...props}
      trigger={<Button>Send the recipe</Button>}
      title="Send Nani’s dal to someone"
      description="They get the recipe and the note about the garlic. Your other recipes stay yours."
      actions={
        <>
          <Button variant="ghost" data-close>
            Not now
          </Button>
          <Button data-close>Send the recipe</Button>
        </>
      }
    >
      <TextField
        label="Their email"
        type="email"
        autoComplete="off"
        placeholder="asha@example.com"
      />
    </Dialog>
  );
}
