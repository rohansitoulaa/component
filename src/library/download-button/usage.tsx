"use client";

import { DownloadButton } from "./download-button";

async function downloadReport(
  report: (share: number) => void,
  signal: AbortSignal,
) {
  const response = await fetch("/reports/march.pdf", { signal });
  if (!response.ok || !response.body) throw new Error("No file");

  const size = Number(response.headers.get("Content-Length"));
  const parts: BlobPart[] = [];
  let received = 0;

  const reader = response.body.getReader();
  for (let next = await reader.read(); !next.done; next = await reader.read()) {
    parts.push(next.value);
    received += next.value.length;
    if (size > 0) report(received / size);
  }

  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(parts));
  link.download = "march.pdf";
  link.click();
  // Some browsers read the file after the click, so free it later.
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

export function ReportDownload() {
  return (
    <DownloadButton onDownload={downloadReport}>Get report</DownloadButton>
  );
}
