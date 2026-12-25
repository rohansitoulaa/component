"use client";

import { useEffect, useState } from "react";
import type { DemoProps } from "@/registry/define";
import { Button } from "./button";
import type meta from "./meta";

export default function Demo({
  size,
  loading,
  disabled,
}: DemoProps<typeof meta>) {
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!saving) return;
    const timer = setTimeout(() => setSaving(false), 1800);
    return () => clearTimeout(timer);
  }, [saving]);

  const state = { loading, disabled };

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button
        size={size}
        disabled={disabled}
        loading={loading || saving}
        loadingLabel="Saving"
        onClick={() => setSaving(true)}
      >
        Save changes
      </Button>
      <Button {...state} size={size} variant="secondary">
        Duplicate
      </Button>
      <Button {...state} size={size} variant="outline">
        Preview
      </Button>
      <Button {...state} size={size} variant="ghost">
        Cancel
      </Button>
      <Button {...state} size={size} variant="destructive">
        Delete
      </Button>
      <Button {...state} variant="outline" size="xs">
        Undo
      </Button>
    </div>
  );
}
