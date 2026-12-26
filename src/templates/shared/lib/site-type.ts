export type Photo = {
  /** An address, or a file in /public such as "/photos/truck.jpg". */
  src: string;
  /** What is in the picture. */
  alt: string;
  /** Picked for this client on purpose, so the build stops listing it. Unsplash allows its photos on a live site. */
  chosen?: true;
  /** The part to keep, as object-position: "50% 42%". */
  focus?: string;
  /** The same on a phone, when it differs. */
  focusPhone?: string;
};

export type Day =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export type Question = {
  question: string;
  answer: string;
  /** The owner has to keep it. The build lists it until they say yes and this is gone. */
  promise?: true;
};
export type Step = { when?: string; title: string; text: string };

export type Review = {
  /** Without quote marks. */
  quote: string;
  name: string;
  /** What was done and where. */
  detail: string;
  /** The house or the work, never a face. */
  photo?: Photo;
  /** The slug of the service or room it is about. */
  service?: string;
  /** "made-up", or where the real one can be read and when they said yes. */
  source: "made-up" | { where: string; url?: string; allowedOn: string };
};

/** What every business has. The trade adds the rest. What nobody knows yet is
    left out: the pages do without it, and the build lists it. */
export type Site = {
  /** Only Magpie's preview sets this. */
  base?: string;
  /** Stops the clock, with its offset: "2026-12-21T14:30-08:00". Only for the preview and tests. */
  now?: string;
  name: string;
  /** The word in the footer, 3 to 16 letters. */
  shortName: string;
  /** What it is, in a few words, for titles: "Roof repairs in Marrow Creek". */
  what: string;
  /** Its own address, https://... without a slash at the end. */
  url: string;
  /** The closest type at schema.org: RoofingContractor, Plumber, Electrician. A trade without its own, such as a cleaner, takes HomeAndConstructionBusiness. */
  schemaType: string;
  phone?: { label: string; href: `tel:+${string}` };
  email?: string;
  address?: {
    place: string;
    street: string;
    town: string;
    region: string;
    postalCode: string;
    country: string;
  };
  /** Only when the client gave it. Never guessed. */
  geo?: { lat: number; lng: number };
  /** Of the business, such as "America/Los_Angeles". */
  timeZone: string;
  locale: string;
  currency: string;
  /** As 24-hour HH:MM. Days that aren't in it are closed. */
  /** "17:00" to "02:00" ends in the night after, and "00:00" to "00:00" is all day. */
  /** Empty for "in the evening" or whatever has no hour. Then `hoursLabel` stands there at any time. */
  hours: { days: Day[]; opens: string; closes: string }[];
  /** Days it is shut all the same: "12-25" every year, "2026-12-24" once. */
  closedOn?: string[];
  hoursLabel: string;
  /** What to say about who picks up. Only with `hours`. */
  answers?: {
    /** In the first HTML, true at any hour. */
    always: string;
    /** {time} is when it closes that day, here and in `openShort`. */
    open: string;
    closed: string;
    /** In the header, next to the number. Both under 28 letters, or the links move into the menu. */
    openShort: string;
    closedShort: string;
  };
  /** The person who rings back. */
  owner: string;
  reviews: Review[];
  /** Pages elsewhere that belong to the business. */
  profiles?: string[];
  privacyHref?: string;
};

/** A business that people ring, so nothing goes without a number and hours. */
export type ReachableSite = Site &
  Required<Pick<Site, "phone" | "email" | "address" | "answers">>;
