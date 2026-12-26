"use client";

import { PageBroke } from "../../components/app/page-problem";

/** Only for broken code. What the data can't give comes back as a value, and
    the page itself says so. */
export default function PageError({ retry }: { retry: () => void }) {
  return <PageBroke onRetry={retry} />;
}
