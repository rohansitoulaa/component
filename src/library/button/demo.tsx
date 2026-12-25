"use client";

import { useEffect, useState } from "react";
import { Button } from "./button";

export default function Demo() {
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!saving) return;
    const timer = setTimeout(() => setSaving(false), 1800);
    return () => clearTimeout(timer);
  }, [saving]);

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button
        loading={saving}
        loadingLabel="Saving"
        onClick={() => setSaving(true)}
      >
        Save changes
      </Button>
      <Button variant="secondary">Duplicate</Button>
      <Button variant="outline">Preview</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="outline" size="xs">
        Undo
      </Button>
    </div>
  );
}
