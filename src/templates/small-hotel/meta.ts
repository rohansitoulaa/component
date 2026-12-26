import { defineTemplate, getWebsiteSteps } from "@/registry/define-template";

export default defineTemplate({
  title: "Small Hotel",
  description:
    "A website for a hotel, an inn or a guesthouse, filled in from one file about the house and its rooms.",
  tags: [
    "small hotel",
    "website template",
    "hotel",
    "inn",
    "guesthouse",
    "bed and breakfast",
    "holiday",
    "rooms",
    "booking",
  ],
  whenToUse: [
    "A house with up to about fifteen rooms, each a little different.",
    "Somebody at the desk who answers questions, or a booking system that knows which nights are gone.",
  ],
  whenNotToUse: [
    "A chain, or a list of places to pick from. Use Stay Card and Search Filters.",
    "A site that has to take the money itself. It only asks, or hands over to a booking system.",
  ],
  notes: [
    "Every fact and every sentence is in `lib/hotel.ts`.",
    "No page may say that a room is free, or that it is gone. Nobody told the site. The one exception is `pickNights` on a site with a booking system, where the button leads to the place that knows.",
    '`booking` is `{ kind: "request" }` when a person answers, and `/book` is then a form. With `kind: "engine"` every "Book" leads to the booking system, with the nights if `withNights` is set. Try one link and look whether the nights arrive.',
    "The form posts to `REQUEST_URL`, the address of any service that turns a form into an email. Without it the form works while developing and fails in production, where the guest sees the number to ring. It never asks for a card.",
    "People walk out by tide times. A production build leaves out every table marked `made-up`, and there is no setting for that. Copy a real one from the harbour office, with its `from` and `until`, or take `tides` out.",
    "A real hotel needs one photo of each room. Ask for them before anything else. A room without one shows its number, which is better than a borrowed photo, and it gets a page once it has a photo and a `page`.",
    "On `/book` the first choice is any room, with the lowest and the highest price, because nobody on the site knows which one is left. More guests than the largest room takes can ask for two.",
    "Without `dinner` the page about the kitchen is about breakfast.",
    "The letter ends the home page and the kitchen's once `NEWSLETTER_URL` is set, the address of the service that keeps the list. Every other footer is a simple one.",
    "`npm run build` lists what is still from the example. Until it is gone, every page says `noindex`.",
    "Read the answers about cancelling, dogs and stairs aloud to the owner. They are promises, and no test can check them.",
    "The hotel, its people, rooms, prices and tides are made up. The photos are samples from Unsplash.",
  ],
  version: "1.2.1",
  added: "2026-12-26",
  updated: "2026-12-26",
  demos: [
    {
      name: "tidewaiter",
      title: "Tidewaiter",
      theme: "dusk",
      now: "2027-06-11T15:20+01:00",
      pages: [
        { path: "/", title: "Home" },
        { path: "/rooms", title: "Rooms and prices" },
        { path: "/rooms/5", title: "Room 5, over the garden" },
        { path: "/rooms/2", title: "Room 2, with the desk" },
        { path: "/rooms/7", title: "Room 7, under the eaves" },
        { path: "/kitchen", title: "Kitchen" },
        { path: "/getting-here", title: "Getting here" },
        { path: "/book", title: "Book" },
        { path: "/404", title: "Page not found" },
      ],
    },
  ],
  mainFile: "lib/hotel.ts",
  typeFiles: ["lib/hotel-type.ts", "lib/hand-over.ts", "lib/site-type.ts"],
  steps: getWebsiteSteps({
    mainFile: "lib/hotel.ts",
    facts:
      "Replace every fact and sentence. Ask for what you don't know, and never make up a review, a price, a tide or a room.",
    form: "Set `REQUEST_URL` to the address the form goes to. With a booking system, set `booking` to its address instead.",
  }),
  nextSteps:
    "Change lib/hotel.ts, then run npm run build. It lists what is still made up. Delete app/favicon.ico.",
});
