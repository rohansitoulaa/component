import type {
  Photo,
  Question,
  Site,
  Step,
} from "@/templates/shared/lib/site-type";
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
};

/** Everything that isn't a house or an owner. */
export type Agency = Site &
  StaySite & {
    onTheWay: OnTheWay[];
    photos: {
      /** Beside the title of the first page. */
      home: Photo;
      valley: Photo;
      river: Photo;
      keys: Photo;
    };
    look: {
      mode: "light" | "dark" | "system";
      /** The icon and the picture of a shared link, as hex. */
      share: { background: string; foreground: string };
    };
    copy: Copy;
  };

/** Every sentence that isn't about one house. A {gap} is filled by the page. */
export type Copy = {
  nav: { houses: string; valley: string; keys: string };
  /** On the button that rings. */
  ring: string;
  home: {
    /** {count} houses in words. */
    title: string;
    text: string;
    metaDescription: string;
    /** Above the houses, while nobody has picked nights. */
    all: string;
    /** After a search: how many take these people. */
    fits: { many: string; one: string; none: string };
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
  };
  place: {
    here: string;
    allPhotos: string;
    factsTitle: string;
    bedsLabel: string;
    dogsLabel: string;
    rulesTitle: string;
    ownerTitle: string;
    ownerBoth: string;
    ownerAll: string;
    /** Over the cheapest stay, while nobody has picked nights. */
    example: string;
    deposit: string;
    ask: string;
    pickNights: string;
    /** On the search of one house. */
    seeCost: string;
    /** What happens after "Ask". */
    note: string;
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
    compare: string;
    askNow: string;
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
    notThese: string;
    change: string;
    name: string;
    email: string;
    note: string;
    noteHint: string;
    nameMissing: string;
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
  valley: {
    metaTitle: string;
    metaDescription: string;
    title: string;
    paragraphs: string[];
    busTitle: string;
    bus: Step[];
    riverTitle: string;
    river: string[];
    questionsTitle: string;
    questions: Question[];
  };
  keys: {
    metaTitle: string;
    metaDescription: string;
    title: string;
    paragraphs: string[];
    questionsTitle: string;
    questions: Question[];
    ownersTitle: string;
  };
  owner: { metaDescription: string; housesTitle: string };
  notFound: {
    title: string;
    text: string;
    placesTitle: string;
    phoneText: string;
  };
  /** When the houses can't be read. */
  failed: { title: string; text: string };
  footer: { road: string; ask: string; join: string };
};
