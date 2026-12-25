import { defineTemplate } from "@/registry/define-template";

export default defineTemplate({
  title: "Local Business",
  description:
    "A website for a roofer, a plumber or a cleaner, filled in from one file about the business.",
  tags: [
    "local business",
    "website template",
    "landing page",
    "roofer",
    "plumber",
    "cleaner",
    "contractor",
    "trades",
    "small business",
  ],
  whenToUse: [
    "A business in one town that lives on phone calls.",
    "A site that has to be ready this week and still look like its owner.",
  ],
  whenNotToUse: [
    "A shop. Use the Ecommerce sections.",
    "A business that takes bookings online. Start from Contact Booking.",
  ],
  notes: [
    "Every fact and every sentence is in `lib/business.ts`.",
    "Reviews say where they come from. A production build leaves out every one marked `made-up`.",
    "The form posts to `REQUEST_URL`, the address of any service that turns a form into an email. Without it the form works while developing and fails in production, where the visitor sees the number to ring.",
    "A public form gets spam. Turn on the filter of the service behind `REQUEST_URL`.",
    "The business, people, prices and reviews in it are made up. The photos are samples from Unsplash.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  pages: [
    { path: "/", title: "Home" },
    { path: "/contact", title: "Contact" },
  ],
  mainFile: "lib/business.ts",
  typeFile: "lib/business-type.ts",
  nextSteps:
    "Change lib/business.ts, set REQUEST_URL to the address the form goes to, then run npm run build. Delete app/favicon.ico.",
});
