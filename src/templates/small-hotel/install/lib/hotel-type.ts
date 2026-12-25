import type {
  Photo,
  Question,
  Site,
  Step,
} from "@/templates/shared/lib/site-type";

export type Room = {
  /** The end of its address: /rooms/5. Not "any" or "two", which the form uses. */
  slug: string;
  /** What it is called in a sentence: "Room 5". */
  name: string;
  /** What sets it apart, in two or three words: "Over the garden". */
  detail: string;
  /** What it is like, in one true sentence. What is odd about it, too. */
  line: string;
  /** For one night. `from` when it depends on the season. */
  price: { amount: number; from?: boolean };
  sleeps: number;
  /** With at least one photo and a `page` it gets a page. Without, a line in the list. */
  photos?: Photo[];
  page?: {
    /** For search results, 70 to 160 characters. */
    description: string;
    /** The heading: "Room 5 looks into the garden." */
    title: string;
    paragraphs: string[];
    /** Bed, water, window, stairs: what people ring about. */
    facts: { name: string; text: string }[];
  };
  /** Where a booking system opens this room, with the same gaps as in `booking`. */
  bookingAddress?: BookingAddress;
};

export type BookingAddress = {
  /** Without nights: "https://app.mews.com/distributor/<id>". */
  address: string;
  /**
   * With nights, when the system can do that. The gaps are {arrive}, {leave},
   * {nights} and {guests}: "https://...?mewsStart={arrive}&mewsEnd={leave}".
   */
  withNights?: string;
};

export type Engine = {
  /** A booking system, which knows what is free. */
  kind: "engine";
  /** How it writes days. Without it, YYYY-MM-DD. */
  dateFormat?: "YYYY-MM-DD" | "DD/MM/YYYY" | "MM/DD/YYYY";
} & BookingAddress;

export type Booking =
  | {
      /** The `owner` reads the question and writes back. */
      kind: "request";
    }
  | Engine;

export type Tide = {
  /** Local time, as YYYY-MM-DDTHH:MM. */
  time: string;
  type: "low" | "high";
};

export type Tides = {
  /**
   * "made-up", which a production build leaves out, or whose table it is and
   * the last day in it, as YYYY-MM-DD.
   */
  source: "made-up" | { from: string; until: string };
  /** Every low and high water, earliest first. */
  times: Tide[];
  /** What it means for a guest, by day: { "2027-06-11": "..." }. */
  notes?: Record<string, string>;
};

export type MealPrice = {
  name: string;
  text?: string;
  /** Without one it is in the price of the room. */
  amount?: number;
};

export type Hotel = Site & {
  /** All of them, by the number on the door. */
  rooms: Room[];
  /** Shown big on the home page: the slugs of three with photos, the best one first. */
  homeRooms: string[];
  /** "£145 to £210 a night, breakfast in" */
  priceLine: string;
  booking: Booking;
  /** 24-hour HH:MM. */
  arriveFrom: string;
  leaveBy: string;
  /** The fewest nights, when it is more than one. */
  minNights?: number;
  /** The most guests who can ask together. */
  maxGuests: number;
  /** Nights when the house is shut. First and last, as YYYY-MM-DD. */
  closed?: { from: string; until: string }[];
  pets: boolean;
  /** Only when somebody gave them. */
  stars?: number;
  /** Leave it out away from the sea. People walk out by these times. */
  tides?: Tides;
  /** In the order they start. Hands at work, never a stranger's face. */
  people: {
    /** 24-hour HH:MM. */
    time?: string;
    line: string;
    name: string;
    role: string;
    photo?: Photo;
  }[];
  /** Leave it out without a restaurant. The page is then about breakfast. */
  dinner?: {
    title: string;
    paragraphs: string[];
    photo: Photo;
    /** What one evening that is over was like. With its day, it stays true. */
    example: { day: string; courses: { name: string; text: string }[] };
    prices: MealPrice[];
  };
  breakfast: {
    title: string;
    paragraphs: string[];
    photo: Photo;
    prices: MealPrice[];
  };
  /** Around the house, on the home page: one wide view, and three more. */
  around: { wide: Photo; tiles: { text: string; photo: Photo }[] };
  photos: {
    /** Behind the words of the home page, so with a calm part at one end. */
    hero: Photo;
    gettingHere: Photo;
    /** Beside the way by train. */
    train: Photo;
    notFound: Photo;
    /** Beside the links of the menu, on a wide screen. */
    menu: Photo;
  };
  /** The house on a real map. */
  mapHref: string;
  copy: Copy;
  look: Look;
};

/** What a page says to search engines: the title of the tab, and 70 to 160 characters. */
type Meta = { metaTitle: string; metaDescription: string };

export type Copy = {
  /** The names of the pages in the menu and footer. */
  nav: {
    rooms: string;
    kitchen: string;
    /** In place of the kitchen, where there is no `dinner`. */
    breakfast: string;
    gettingHere: string;
    book: string;
  };
  /** On the main button. Only one that leads to a booking system may say "free". */
  pickNights: string;
  /** {room} is the name of the room. */
  askFor: string;
  /** On the button that rings. */
  ring: string;
  /** After a price: "a night, breakfast in". */
  priceUnit: string;
  home: {
    title: string;
    /** `priceLine` comes after it. */
    description: string;
    metaDescription: string;
    roomsTitle: string;
    allRooms: string;
    peopleTitle: string;
    reviewsTitle: string;
  };
  rooms: Meta & {
    title: string;
    intro: string;
    pricesTitle: string;
    /** Beside the list, what holds for all of them. */
    pricesFor: { title: string; note: string };
    /** {count} is the number of guests. */
    sleeps: string;
    /** In the row of a room without a page, which leads to `/book`. */
    askForIt: string;
    questionsTitle: string;
    questions: Question[];
  };
  room: { othersTitle: string };
  kitchen: Meta & {
    /** Before the courses of `dinner.example`. {day} is its day. */
    example: string;
    pricesTitle: string;
    dinnerPrices: string;
    breakfastPrices: string;
    /** In place of a price that is in the price of the room. */
    included: string;
  };
  gettingHere: Meta & {
    title: string;
    text: string;
    openMap: string;
    trainTitle: string;
    train: Step[];
    questionsTitle: string;
    questions: Question[];
  };
  /** Only for a person who answers. No word here may say that a room is free. */
  book: Meta & {
    title: string;
    /** Under the heading. */
    intro: string;
    /** The same once a room is picked. {room} is its name. */
    introRoom: string;
    /** The first choice, for somebody who has no room in mind. */
    any: {
      name: string;
      /** In a sentence and on the button: "Ask Maud for any room". */
      inSentence: string;
      detail: string;
    };
    /** For more guests than the largest room takes. */
    two: { name: string; inSentence: string; detail: string };
    /** Shows the other rooms, for somebody who came from the page of one. */
    change: string;
    /** By the button. */
    note: string;
    /** Under the form: what their address is used for. */
    privacy: string;
    /** {room}, {day} and {when}, which is the hour the desk writes back by. */
    sent: string;
    /** {phone} is the number. */
    failed: string;
    /** On a page of its own, where scripts are off. True at any hour. */
    sentPage: string;
    notSentPage: string;
    /** The same when the nights are the reason. {nights} is `minNights`. */
    tooShortPage: string;
    closedPage: string;
    overPage: string;
    /** On the button. {room} is the name of the room. */
    ask: string;
    askNoRoom: string;
    /** On one of the days in `closed`, and on the day after the last night before it. */
    closedDay: string;
    closedLeave: string;
    closedBetween: string;
    /** For nights that have one of those days in them. */
    closed: string;
    /** For fewer nights than `minNights`, which is {nights}. */
    tooShort: string;
    /** For a day that ended while the page was open. */
    over: string;
    /** On a button to other nights. {from} and {to} are days. */
    otherNights: string;
    /** For more guests than two rooms take. {phone} is the number. */
    tooMany: string;
    questionsTitle: string;
    questions: Question[];
  };
  tides: {
    /** For a day that isn't in the table. */
    ask: string;
    low: string;
    high: string;
    /** In the menu. {time} is the next low water of today. */
    today: string;
    /** Over the month, where every day has its low water. */
    calendar: string;
  };
  /** In the footer, with `look.footer` set to "letter". */
  letter?: {
    title: string;
    /** The last one, as it was sent. */
    text: string;
    date: string;
    sign: string;
    /** Days whose low water stands over it, as YYYY-MM-DD, and what they are called. */
    days?: { day: string; label: string }[];
    lowWater: string;
    send: string;
    /** After it is sent, also on a page of its own. */
    sent: string;
    notSent: string;
  };
  notFound: { title: string; text: string; home: string };
};

export type Look = {
  /** Which end of the first photo is calm enough for words. */
  heroText: "top" | "bottom";
  homeOrder: ("rooms" | "around" | "people" | "reviews" | "answer")[];
  /** The side of the wide window in the first row of rooms. */
  roomRow: "start" | "end";
  /** The ground of the open menu. */
  menuTone: "dark" | "light";
  /** The space between the photos around the house, in pixels. */
  bentoGap: 16 | 24 | 32;
  /** The letter needs `NEWSLETTER_URL`, and is on the home page and the kitchen's. Everywhere else the footer is simple. */
  footer: "letter" | "simple";
  mode: "system" | "light" | "dark";
  /** For the picture shown when the link is shared, as hex. */
  share: { background: string; foreground: string };
};
