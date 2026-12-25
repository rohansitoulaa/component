"use client";

import { ContactPage } from "./install/components/site/contact-page";
import { HomePage } from "./install/components/site/home-page";
import { business as thackle } from "./install/lib/business";

/** Nothing leaves the browser. */
async function pretendToSend() {
  await new Promise((done) => setTimeout(done, 1000));
  return { sent: true };
}

/** The pages in Magpie, at the paths in meta.ts. */
export default function Preview({
  path,
  base,
}: {
  path: string;
  /** Where the preview is, so its links stay in it. */
  base: string;
}) {
  const business = { ...thackle, base };
  if (path === "/contact") {
    return <ContactPage business={business} onSend={pretendToSend} />;
  }
  return <HomePage business={business} demoReviews={business.reviews} />;
}
