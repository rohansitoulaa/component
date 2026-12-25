"use client";

import { Button } from "@/library/button/button";
import { ConfirmDialog } from "./confirm-dialog";

export function CloseAccount({
  email,
  close,
}: {
  email: string;
  close: () => Promise<void>;
}) {
  return (
    <ConfirmDialog
      trigger={<Button variant="destructive">Close my account</Button>}
      title="Close your account?"
      description={`Everything under ${email} is deleted tonight, invoices included.`}
      confirmLabel="Close my account"
      cancelLabel="Keep my account"
      onConfirm={close}
    />
  );
}
