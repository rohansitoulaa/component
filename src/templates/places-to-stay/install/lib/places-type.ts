import type { Booking, BookingAddress } from "@/templates/shared/lib/hand-over";
import type { NightProblem } from "@/templates/shared/lib/nights";
import type { Photo, Question, Site } from "@/templates/shared/lib/site-type";

/* What a house is, what a stay costs and what the site can ask for. */

/** Whole cents: €148 is 148_00. A sum of cents is never off by one. */
export type Cents = number;

/** Among the `fees` it is what nobody can refuse, and in every total from the
    first list on. Among the `extras` somebody can choose it, and it is in none. */
export type Fee = {
  /** As the guest reads it: "Cleaning, once". */
  name: string;
  amount: Cents;
  /** What it is paid for. "adult-night" is the visitor tax in most places. */
  per:
    | "stay"
    | "night"
    | "person-stay"
    | "person-night"
    | "adult-night"
    | "dog-stay";
};

/** A time in the year with its own price and rules. */
export type Season = {
  /** As it stands after "3 nights": "this summer". Two prices with one name, one after the other, are one summer. */
  name: string;
  /** The first night and the last one, as YYYY-MM-DD. */
  from: string;
  until: string;
  night: Cents;
  /** For seven nights in a row that are all in this season. */
  week?: Cents;
  /** For whoever arrives in it. Without it any number will do, and the build says that nobody has said. */
  minNights?: number;
  /** The one day on which people arrive and leave. 6 is Saturday, 0 is Sunday. Without it, any day. With it, a week that begins before the season or ends after it belongs to it entirely, with its price and its rules. */
  changeOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
};

export type Place = {
  /** The end of its address: /places/under-the-tooth. */
  slug: string;
  name: string;
  /** What is odd about it, in one or two true sentences. Nobody else can write it. */
  line: string;
  /** The slug of an owner. */
  owner: string;
  /** The road, the valley or the village. */
  area: string;
  /** Without it, the house stands in a plain row. Where exactly it stands is on no page, because many houses are empty in November. */
  road?: { minutesUp: number; stop: string };
  /** Beds for people, children too. */
  sleeps: number;
  /** Without it, no page says anything about rooms and beds. */
  bedrooms?: { name: string; beds: string }[];
  /** Where each one is and what is in it: "Upstairs, with a bath". Without it, no page says anything. */
  bathrooms?: string[];
  /** The most dogs, and 0 is none. "yes" when nobody has said how many. */
  dogs: number | "yes";
  facts: { name: string; text: string }[];
  /** The first is the house from outside. Without any, its minutes up the road stand there, or nothing, and never a photo of another house. */
  photos: Photo[];
  /** In their order. One with a change day counts over the others, and otherwise none may lie over another. A night in none of them has no price yet. */
  seasons: Season[];
  /** What this house costs on top. The fees for every house are in the site's file. */
  fees: Fee[];
  /** What somebody can choose, never picked already. It stands under the total with what it comes to for these people. */
  extras?: Fee[];
  /** Held back and returned, so it is under the total and not in it. */
  deposit?: { amount: Cents; text: string };
  /** The first night and the last one of each time it is shut. */
  closed?: { from: string; until: string }[];
  rules: Question[];
  /** Where a booking system opens this house. */
  bookingAddress?: BookingAddress;
};

/** A house that isn't let any more. Its address still leads somewhere. */
export type GoneHouse = Pick<Place, "slug" | "name" | "area"> & {
  /** How far up it was. Without it, no other house is next to it. */
  minutesUp?: number;
};

export type GonePlace = {
  name: string;
  /** The one before it on the road and the one after. */
  near: Pick<Place, "slug" | "name" | "line">[];
};

/** Who a house belongs to. Their number and email have no place here: questions go to the one who has the keys. */
export type Owner = {
  slug: string;
  /** As a title: "Burgi", "The Lechners". */
  name: string;
  line: string;
};

/** With all their houses, in the order of the road. */
export type OwnerWithHouses = Owner & {
  houses: Pick<Place, "slug" | "name" | "line" | "area" | "road">[];
};

/** What the sums and the data need to know about the site. */
export type StaySite = Pick<
  Site,
  "now" | "name" | "phone" | "timeZone" | "locale" | "currency"
> & {
  /** Where the houses come from: places.ts, or lib/data/own.ts. */
  data: "file" | "own";
  booking: Booking;
  /** On top of every house, such as a visitor tax. */
  fees: Fee[];
  /** The stay that a price is for while nobody has picked nights. A house that wants more nights than this gets its own fewest. */
  usualNights: number;
};

/* Who comes, and when. */

export type Party = { adults: number; children: number; dogs: number };
export type Nights = { arrive: string; leave: string };
export type Stay = Party & Nights;
/** Without nights, somebody is only looking. */
export type Wish = Party & Partial<Nights>;

export type Search = Wish & {
  area?: string;
  /** At least so many. */
  bedrooms?: number;
  /** Without it, the order of the road. */
  sort?: "price" | "beds";
  page: number;
  /** The nights in the address have passed, so they aren't in here. */
  isOver?: true;
};

/** Today at the houses, and what the site says for all of them. */
export type Terms = { today: string } & Pick<StaySite, "fees" | "usualNights">;

/* What it costs. */

/** `amount` is always `count` times `each`. */
export type CostLine = { count: number; each: Cents; amount: Cents } & (
  { what: "night" | "week" } | { what: "fee"; name: string; per: Fee["per"] }
);

export type Reason =
  NightProblem | "wrong-day" | "too-many-people" | "no-dogs" | "no-price-yet";

/** Why these people can't have these nights, and nights near by that work. */
export type WhyNot = { why: Reason; instead?: Nights };

export type FeeLine = Extract<CostLine, { what: "fee" }>;

/** Every line and their sum, or why there is none. The `extras` aren't in it. */
export type Cost =
  | { ok: true; lines: CostLine[]; total: Cents; extras: FeeLine[] }
  | ({ ok: false } & WhyNot);

/** What the coming season costs. Both ends are stays that the rules let through. */
export type SeasonCost = {
  ok: true;
  /** The `name` of the season. */
  season: string;
  nights: number;
  least: Cents;
  /** The same as `least` when every stay costs the same. */
  most: Cents;
};

/** One house for one wish. Every page gets its price from here. */
export type PlaceWithCost = {
  place: Place;
  /** The nights that were asked for, if they can be had. */
  stay?: Stay;
  /** Without nights it is what the coming season costs. */
  cost: Cost | SeasonCost;
};

/* What the site asks its data. */

export type Problem = "not-found" | "failed";

/** Everything that can go wrong comes back as a value. Nothing is thrown. */
export type Result<T> = { ok: true; data: T } | { ok: false; problem: Problem };

/** How a site with these houses is built up. `getShape` decides it. */
export type Shape = {
  /** What the first page is: the houses, or the search and the areas. */
  first: "list" | "areas";
  hasFilters: boolean;
  /** Whether every house says how many bedrooms it has. */
  hasBedrooms: boolean;
  /** Without it, all of them are on one page. */
  perPage?: number;
  /** In the order they are shown. */
  groups: { area: string; count: number; hasRoad: boolean }[];
};

export type PlacePage = {
  /** What was really asked: a page after the last one is the last one. */
  search: Search;
  /** The houses that fit, as far as they are on this page. */
  fits: PlaceWithCost[];
  /** The others, each with its reason. They come after the last one that fits. */
  others: PlaceWithCost[];
  /** The one with the most beds, when beds are all that is missing everywhere. */
  largest?: Pick<Place, "name" | "sleeps">;
  /** How many fit. */
  found: number;
  /** How many there are in this area, with this many bedrooms. */
  total: number;
  pages: number;
  /** Of all houses, whatever was asked. */
  shape: Shape;
};
