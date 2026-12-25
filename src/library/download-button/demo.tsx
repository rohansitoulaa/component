"use client";

import { DownloadButton } from "./download-button";

async function pretendDownload(report: (share: number) => void) {
  for (const share of [0.08, 0.21, 0.27, 0.46, 0.63, 0.7, 0.88, 1]) {
    await new Promise((resolve) => setTimeout(resolve, 280));
    report(share);
  }
}

export default function Demo() {
  return (
    <DownloadButton onDownload={pretendDownload}>Get report</DownloadButton>
  );
}
