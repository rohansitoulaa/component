import type { StaySite } from "./places-type";

/** Varnside, its people, houses and prices are made up. */
export const varnside: StaySite = {
  name: "Varnside",
  phone: { label: "+49 89 99998 114", href: "tel:+498999998114" },
  timeZone: "Europe/Berlin",
  locale: "en-GB",
  currency: "EUR",
  data: "file",
  booking: { kind: "request" },
  fees: [
    { name: "Visitor tax", amount: 2_00, per: "adult-night" },
    { name: "Dogs, for the stay", amount: 20_00, per: "dog-stay" },
  ],
};
