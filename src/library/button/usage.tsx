"use client";

import { useState } from "react";
import { Button } from "./button";

export function SaveInvoice({ save }: { save: () => Promise<void> }) {
  const [saving, setSaving] = useState(false);

  async function handleClick() {
    setSaving(true);
    try {
      await save();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Button
      loading={saving}
      loadingLabel="Saving invoice"
      onClick={handleClick}
    >
      Save invoice
    </Button>
  );
}
