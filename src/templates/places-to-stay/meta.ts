import { defineTemplate, getWebsiteSteps } from "@/registry/define-template";

export default defineTemplate({
  title: "Places to Stay",
  description:
    "A website for an agency with several houses to rent, where every price is for the whole stay and every house says why it doesn’t fit.",
  tags: [
    "places to stay",
    "website template",
    "holiday homes",
    "vacation rentals",
    "cottages",
    "cabins",
    "chalets",
    "agency",
    "booking",
  ],
  whenToUse: [
    "Two to about three hundred houses, cabins or flats, let by one person or an agency.",
    "Somebody who answers questions about nights, or a booking system that knows which are gone.",
  ],
  whenNotToUse: [
    "One house with rooms. Use Small Hotel.",
    "A site that has to take the money itself, or where strangers put up their own houses.",
  ],
  notes: [
    "The agency and its sentences are in `lib/agency.ts`, the houses in `lib/places.ts`, who they belong to in `lib/owners.ts`.",
    "Every total comes from `getOffer` in `lib/cost.ts`: the list, the page of a house, side by side, the question and what is sent. Never work one out anywhere else, and never show a price for a night on its own.",
    "A fee that nobody can refuse is in `fees`, of a house or of the site, and so in every total. In a sentence it is a surprise.",
    "Money is in whole cents: `148_00` is €148.",
    "No page may say that a house is free or taken. Nobody told the site.",
    "Every photo must be of the client’s own house. In the example the second photo of a house is often another real house that matches. A house without a photo shows how many minutes up the road it is.",
    "No street and no map of the houses, because many of them stand empty in November.",
    "The question posts to `REQUEST_URL`, the address of any service that turns a form into an email. Without it the form works while developing and fails in production, where the guest sees the number to ring. Totals are worked out again before it is sent.",
    "Without a road, take `road` out of the houses. Then there is no line.",
    "`npm run build` lists what is still from the example. Until it is gone, every page says `noindex`.",
    "Read the facts and the rules of each house aloud to its owner. They are promises, and no test can check them.",
    "The valley, its people, houses and prices are made up. The photos are samples from Unsplash.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  demos: [
    {
      name: "varnside",
      title: "Varnside",
      theme: "hay",
      now: "2027-05-20T20:10+02:00",
      pages: [
        { path: "/", title: "The road" },
        { path: "/places/under-the-tooth", title: "Under the Tooth" },
        { path: "/places/green-shutters", title: "Green Shutters" },
        { path: "/places/two-barns", title: "Two Barns" },
        { path: "/side-by-side", title: "Side by side" },
        { path: "/ask", title: "Ask" },
        { path: "/valley", title: "The valley" },
        { path: "/keys", title: "Who has the keys" },
        { path: "/owners/burgi", title: "Burgi’s houses" },
        { path: "/404", title: "Page not found" },
      ],
    },
  ],
  mainFile: "lib/agency.ts",
  typeFiles: [
    "lib/places-type.ts",
    "lib/agency-type.ts",
    "lib/hand-over.ts",
    "lib/site-type.ts",
  ],
  questions: [
    "Who answers, and how fast really?",
    "What does each house cost, by season? Which day do people arrive, and how many nights at least?",
    "Which fees can nobody avoid? What is given back?",
    "What is odd about each house, and what do guests complain about?",
    "In what order would you show somebody the houses, driving?",
    "Who owns each one, and may their name be on the site?",
    "Do the photos show this house, and whose are they?",
    "Is there a booking system?",
  ],
  steps: getWebsiteSteps({
    mainFile: "lib/agency.ts",
    facts:
      "Start with one house in `lib/places.ts`, complete with its fees, and look at its page and its total with the owner. Then the others, `lib/owners.ts` and every sentence in `lib/agency.ts`. Never make up a price, a fee or a house.",
    form: "Set `REQUEST_URL` to the address the question goes to, and send one to yourself. With a booking system, set `booking` to its address instead.",
  }),
  nextSteps:
    "Change lib/places.ts and lib/agency.ts, then run npm run build. It lists what is still made up. Delete app/favicon.ico.",
});
