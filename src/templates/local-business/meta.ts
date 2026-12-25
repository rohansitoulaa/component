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
    "`npm run build` lists what is still from the example. Until it is gone, every page says `noindex`.",
    'The advice under "Before we get there" is the client\'s word. Have them read it before it goes live.',
    "A public form gets spam. Turn on the filter of the service behind `REQUEST_URL`.",
    "Nothing makes the site better than one set of photos of the real crew, truck and yard, taken on one day.",
    "Answers marked `promise`, such as how soon somebody comes tonight, are the owner's to keep. The build lists them until the owner says yes and the mark is gone. So is `answers`, who picks up after hours.",
    "Another trade needs its own photos and words first, then `look`, a theme and a font. Wrenlow in the preview is this template with all five changed.",
    "The business, people, prices and reviews in it are made up. The photos are samples from Unsplash.",
  ],
  version: "1.1.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  demos: [
    {
      name: "thackle",
      title: "Thackle Roofing",
      theme: "default",
      now: "2026-12-21T14:30-08:00",
      pages: [
        { path: "/", title: "Home" },
        { path: "/services", title: "Repairs and prices" },
        { path: "/services/ceiling-stain", title: "Service: a brown ring" },
        { path: "/services/inspection", title: "Service: grit in the gutter" },
        {
          path: "/services/wind-damage",
          title: "Service: shingles on the lawn",
        },
        { path: "/services/tarp", title: "Service: daylight in the attic" },
        { path: "/about", title: "About" },
        { path: "/contact", title: "Contact" },
        { path: "/404", title: "Page not found" },
      ],
    },
    {
      name: "wrenlow",
      title: "Wrenlow Plumbing",
      theme: "brick",
      now: "2026-12-21T14:30-07:00",
      pages: [
        { path: "/", title: "Home" },
        { path: "/services", title: "What it costs" },
        { path: "/services/hidden-leak", title: "Service: a wet patch" },
        {
          path: "/services/running-toilet",
          title: "Service: a toilet at night",
        },
        { path: "/services/low-pressure", title: "Service: a weak shower" },
        {
          path: "/services/knocking-heater",
          title: "Service: a heater that knocks",
        },
        { path: "/about", title: "Who comes" },
        { path: "/contact", title: "Where to find us" },
        { path: "/404", title: "Page not found" },
      ],
    },
  ],
  mainFile: "lib/business.ts",
  typeFiles: ["lib/business-type.ts", "lib/site-type.ts"],
  work: {
    facts:
      "Replace every fact and sentence. Ask for what you don't know, and never make up a review, a price or a license.",
    form: "Set `REQUEST_URL` to the address the form goes to.",
  },
  nextSteps:
    "Change lib/business.ts, then run npm run build. It lists what is still made up. Delete app/favicon.ico.",
});
