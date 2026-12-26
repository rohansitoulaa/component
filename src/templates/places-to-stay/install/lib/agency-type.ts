import type { Photo, Question, Site } from "@/templates/shared/lib/site-type";
import type { StaySite } from "./places-type";

/** Something you pass on the road that isn't a house. */
export type OnTheWay = {
  /** The area whose road it is on. */
  area: string;
  minutesUp: number;
  /** Two or three words, for the road lying down: "Swimming place". */
  name: string;
  /** A sentence, for the list. Without one it is only on the road lying down. */
  text?: string;
  /** What the page about the place says about it. */
  more: string;
};

/** A page beside the houses. Everything about it is in this one entry. */
export type OwnPage = {
  /** Its address, such as "/valley". One word after the slash. */
  path: `/${string}`;
  /** What it is called in the menu. */
  menu: string;
  /** For the tab and search results. */
  metaTitle: string;
  metaDescription: string;
  title: string;
  /** {houses} is how many there are, in words. */
  paragraphs: string[];
  photo?: Photo;
  questionsTitle: string;
  /** Without any, they aren't on the page. */
  questions: Question[];
};

/** Everything that isn't a house or an owner. */
export type Agency = Site &
  StaySite & {
    onTheWay: OnTheWay[];
    /** Who runs this, and what happens to what somebody writes. Without a `company` the footer names nobody. */
    legal: { company?: string; imprint: Legal; privacy: Legal };
    /** Beside the title of the first page. Without it the title has the whole width. */
    homePhoto?: Photo;
    /** Leave one out, and no page links to it. */
    pages: {
      /** Where it is, and how to get there. */
      around?: OwnPage & {
        /** Over what you pass on the way. */
        stopsTitle: string;
        /** One more thing to tell, with a photo on the other side. */
        second?: { title: string; paragraphs: string[]; photo?: Photo };
      };
      /** Who answers, and with several owners who they are. */
      people?: OwnPage & {
        /** Over the owners. {owners} and {houses} are how many. */
        ownersTitle: string;
      };
    };
    look: {
      mode: "light" | "dark" | "system";
      /** The icon and the picture of a shared link, as hex. */
      share: { background: string; foreground: string };
    };
    copy: Copy;
  };

/** A page with nothing but titles and paragraphs. */
export type Legal = {
  title: string;
  parts: { title: string; paragraphs: string[] }[];
};

/** Every sentence that isn't about one house. A {gap} is filled by the page. */
export type Copy = {
  /** On the button that rings. */
  ring: string;
  home: {
    /** What the houses are called in the menu. */
    menu: string;
    /** {count} houses in words. */
    title: string;
    text: string;
    metaDescription: string;
    /** Above the houses, while nobody has picked nights. */
    all: string;
    /** After a search: how many take these people. */
    fits: { many: string; one: string; none: string };
    /** On a page of many: "{from} to {to} of {all}". */
    range: string;
    /** Beside the order: what "Keep" is for. */
    keepHint: string;
    /** On a phone, on the line that opens the search. */
    pick: string;
    /** On the button that searches. */
    show: string;
    /** When no house has the beds: "{house} takes {count}". */
    largest: string;
    /** Above those that don't fit. */
    others: { many: string; one: string };
    order: string;
    byPrice: string;
    byBeds: string;
    /** The nights in the address have passed. */
    over: string;
    endTitle: string;
    endText: string;
    /** While the houses are on their way. */
    loading: string;
  };
  /** From sixteen houses on. */
  filters: {
    area: string;
    bedrooms: string;
    /** "{count} or more". */
    atLeast: string;
    any: string;
    /** The button on a phone, and what it says with some chosen. */
    open: string;
    chosen: string;
    show: string;
    clear: string;
    /** How many the list shows now: "{count} houses". */
    result: { many: string; one: string };
  };
  /** The first page from 61 houses on. */
  areas: {
    title: string;
    count: { many: string; one: string };
    /** The link to all of them, and the title of that page. */
    all: string;
    metaDescription: string;
  };
  place: {
    here: string;
    allPhotos: string;
    factsTitle: string;
    bedsLabel: string;
    bathroomsLabel: string;
    dogsLabel: string;
    rulesTitle: string;
    ownerTitle: string;
    ownerBoth: string;
    ownerAll: string;
    deposit: string;
    ask: string;
    pickNights: string;
    /** Opens the search again. */
    change: string;
    /** On the search of one house. */
    seeCost: string;
    /** What happens after "Ask". */
    note: string;
  };
  price: {
    /** Before the sum. */
    total: string;
    /** Under the sum, over what somebody can choose. */
    extras: string;
  };
  /** Why a house doesn't fit. */
  why: {
    tooMany: string;
    noDogs: string;
    fewerDogs: string;
    wrongDay: string;
    tooShort: string;
    closed: string;
    noPrice: string;
    over: string;
    /** A link to nights that work: "Try {nights}". */
    try: string;
  };
  keep: {
    keep: string;
    kept: string;
    bar: { one: string; many: string };
    full: string;
    /** By keyboard, from a kept house to the bar. */
    toBar: string;
    compare: string;
    askNow: string;
  };
  /** Said instead of asking, when `booking` is a booking system. */
  engine: {
    /** On the button that opens it. It is the one page that knows. */
    open: string;
    /** On the way to /ask with the kept houses. */
    askNow: string;
    /** The title there. {nights} is "11 to 14 June". */
    title: string;
    note: string;
    /** For one that can't be given the nights. */
    noteNoNights: string;
  };
  side: {
    title: string;
    text: string;
    ask: string;
    empty: string;
    more: string;
    /** What stands before each row. */
    rows: {
      total: string;
      minutes: string;
      sleeps: string;
      bedrooms: string;
      bathrooms: string;
      dogs: string;
      odd: string;
    };
  };
  ask: {
    metaTitle: string;
    /** {nights} is "11 to 14 June". */
    title: string;
    titleNoNights: string;
    text: string;
    /** Under each house. {house} is the one before it. */
    order: [string, string, string];
    up: string;
    down: string;
    remove: string;
    /** Said to screen readers after a move: "{house} is {place} now". */
    moved: string;
    /** Houses in the address that aren't there any more. */
    gone: { one: string; many: string };
    /** More than three in the address, which happens without scripts. */
    leftOut: { one: string; many: string };
    notThese: string;
    change: string;
    name: string;
    email: string;
    note: string;
    noteHint: string;
    nameMissing: string;
    emailMissing: string;
    emailWrong: string;
    send: string;
    /** Under the button. */
    after: string;
    privacy: string;
    emptyTitle: string;
    emptyText: string;
    needNights: string;
    /** Every kept house has a reason. */
    noneFits: string;
    toRoad: string;
    /** After it was sent. {when} is when an answer comes. */
    sentTitle: string;
    sent: string;
    /** For the page without scripts, which doesn't know the hour. */
    sentPage: string;
    failed: string;
    failedPage: string;
    overPage: string;
    /** The rules or a price changed while the page was open. */
    changedPage: string;
  };
  owner: { metaDescription: string; housesTitle: string };
  notFound: {
    title: string;
    text: string;
    placesTitle: string;
    phoneText: string;
  };
  /** A house that isn't let any more. */
  gone: {
    title: string;
    /** Above the ones next to it: one or two. */
    near: { one: string; many: string };
  };
  /** When the houses can't be read. */
  failed: { title: string; text: string };
  /** Said instead, as long as the site has no number. */
  noPhone: {
    failed: string;
    askFailed: string;
    /** For the page without scripts. */
    askFailedPage: string;
  };
  footer: { join: string; imprint: string; privacy: string };
};
