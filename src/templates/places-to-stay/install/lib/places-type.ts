import type { Booking, BookingAddress } from "@/templates/shared/lib/hand-over";
import type { NightProblem } from "@/templates/shared/lib/nights";
import type { Photo, Question, Site } from "@/templates/shared/lib/site-type";

/* What a house is, what a stay costs and what the site can ask for. */

/** Whole cents: €148 is 148_00. A sum of cents is never off by one. */
export type Cents = number;

/** What nobody can refuse. It is in every total from the first list on. */
export type Fee = {
  /** As the guest reads it: "Cleaning, once". */
  name: string;
  amount: Cents;
  /** What it is paid for. "adult-night" is the visitor tax in most places. */
  per: "stay" | "night" | "person-night" | "adult-night" | "dog-stay";
};

/** A time in the year with its own price and rules. */
export type Season = {
  /** The first night and the last one, as YYYY-MM-DD. */
  from: string;
  until: string;
  night: Cents;
  /** For seven nights in a row that are all in this season. */
  week?: Cents;
  /** For whoever arrives in it. */
  minNights: number;
  /** The one day on which people arrive and leave. 6 is Saturday, 0 is Sunday. Without it, any day. */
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
  bedrooms: { name: string; beds: string }[];
  /** The most dogs. 0 is none. */
  dogs: number;
  facts: { name: string; text: string }[];
  /** The first is the house from outside. Without any, its minutes stand there, and never a photo of another house. */
  photos: Photo[];
  /** In their order, none over another. A night in none of them has no price yet. */
  seasons: Season[];
  /** What this house costs on top. The fees for every house are in the site's file. */
  fees: Fee[];
  /** What somebody can choose. It is on the page of the house, in no total, and never picked already. */
  extras?: { name: string; amount: Cents }[];
  /** Held back and returned, so it is under the total and not in it. */
  deposit?: { amount: Cents; text: string };
  /** The first night and the last one of each time it is shut. */
  closed?: { from: string; until: string }[];
  rules: Question[];
  /** Where a booking system opens this house. */
  bookingAddress?: BookingAddress;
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
  houses: Pick<Place, "slug" | "name" | "line">[];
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

/** Today at the houses, and the fees that all of them have. */
export type Terms = { today: string; fees: Fee[] };

/* What it costs. */

/** `amount` is always `count` times `each`. */
export type CostLine = { count: number; each: Cents; amount: Cents } & (
  { what: "night" | "week" } | { what: "fee"; name: string }
);

export type Reason =
  NightProblem | "wrong-day" | "too-many-people" | "no-dogs" | "no-price-yet";

/** Why these people can't have these nights, and nights near by that work. */
export type WhyNot = { why: Reason; instead?: Nights };

/** Every line and their sum, or why there is none. */
export type Cost =
  { ok: true; lines: CostLine[]; total: Cents } | ({ ok: false } & WhyNot);

/** One house for one wish. Every page gets its price from here. */
export type PlaceWithCost = {
  place: Place;
  /** What the total is for. Without nights in the wish it is the cheapest stay of the next twelve months. */
  stay?: Stay;
  cost: Cost;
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
  /** Without it, all of them are on one page. */
  perPage?: number;
  /** In the order they are shown. */
  groups: { area: string; count: number; hasRoad: boolean }[];
};

export type PlacePage = {
  /** What was really asked: a page after the last one is the last one. */
  search: Search;
  /** The houses that fit, one page of them. */
  fits: PlaceWithCost[];
  /** All the others, each with its reason. */
  others: PlaceWithCost[];
  /** How many fit. */
  found: number;
  /** How many there are in this area, with this many bedrooms. */
  total: number;
  pages: number;
  /** Of all houses, whatever was asked. */
  shape: Shape;
};
