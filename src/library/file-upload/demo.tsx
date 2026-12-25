"use client";

import { useRef } from "react";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { FileUpload, type UploadControls } from "./file-upload";

export default function Demo(props: DemoProps<typeof meta>) {
  const tries = useRef(0);

  /** Nothing leaves the browser. Every third try fails, to show Retry. */
  async function pretend(file: File, { signal, onProgress }: UploadControls) {
    const fails = ++tries.current % 3 === 0;
    for (let step = 1; step <= 10; step++) {
      await new Promise((resolve) => setTimeout(resolve, 150));
      if (signal.aborted) return;
      if (fails && step === 6) throw new Error("The connection dropped");
      onProgress(step / 10);
    }
  }

  return (
    <FileUpload
      {...props}
      label="Receipts"
      hint="PDF or photo, up to 5 MB"
      accept="image/*,.pdf"
      maxSize={5_000_000}
      upload={pretend}
      className="max-w-xs"
    />
  );
}
