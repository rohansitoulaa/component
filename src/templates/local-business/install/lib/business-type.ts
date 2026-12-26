import type {
  Photo,
  Question,
  ReachableSite,
  Step,
} from "@/templates/shared/lib/site-type";

export type Service = {
  /** The end of its address: /services/ceiling-stain. */
  slug: string;
  /** What the trade calls it. Used in the price list and in titles. */
  name: string;
  /** What the customer sees at home. The heading on its page and on the home page. */
  seen?: string;
  /** What the form says it is about, when the name alone isn't clear: "Metal roof". */
  about?: string;
  /** What it usually is. One or two sentences. */
  summary: string;
  /** What the price list says it is, when the summary doesn't fit there. */
  listText?: string;
  group: string;
  price: { amount: number; from?: boolean; note?: string };
  /** "One morning", "Three to five days". */
  time?: string;
  /** Shown on the home page, under `spottedTitle`. Three to six in all. */
  onHome?: boolean;
  /** Three steps and three questions the client answered. Without them leave it out: then it is a line in the price list that leads to the form. */
  page?: {
    /** For the tab and search results. The price comes after it. */
    title: string;
    /** For search results, 70 to 160 characters. */
    description: string;
    intro: string;
    photo: Photo;
    /** On the photo, before the price. Without it, the name. */
    tag?: string;
    stepsTitle: string;
    steps: Step[];
    questions: Question[];
  };
};

export type Business = ReachableSite & {
  area: {
    /**
     * Where you set out from. The map is only there when this and every town
     * have a position, across and down in percent. Without them the towns are a
     * list, so never guess one.
     */
    yard?: { label: string; x: number; y: number };
    places: {
      name: string;
      x?: number;
      y?: number;
      /** From the yard, on 400 by 300. */
      road?: string;
      /** What to know about going there, when there is something. */
      line?: string;
    }[];
    /** The drawn country with the roads above, or a picture of a real map, 4 by 3. */
    map?: "drawing" | Photo;
  };
  people: { name: string; role: string }[];
  services: Service[];
  photos: { hero: Photo; spotted: Photo; process: Photo; about: Photo };
  /** `false` when the trade needs none here. */
  license?: string | false;
  /**
   * After sending, the form says when the owner rings back: before closing, or
   * two hours after opening on the next day. "agreed" once the owner said yes,
   * "none" to leave the time out.
   */
  ringBack?: "agreed" | "none";
  copy: Copy;
  look: Look;
};

export type Copy = {
  /** The names of the pages in the header and footer. */
  nav: { services: string; about: string; contact: string };
  home: {
    /** The headline, and the picture of a shared link. Nine words or fewer. */
    title: string;
    /** Under the headline: who you are and what happens next. */
    description: string;
    /** For search results, like every `metaDescription`: 70 to 160 characters. */
    metaDescription: string;
    /** Three or four steps. A trade without emergencies says "Before we come". */
    firstAid: { title: string; text?: string; steps: Step[] };
    /** Over the services with `onHome`. */
    spottedTitle: string;
    /** Over the reviews, here and on a service page. */
    reviewsTitle: string;
  };
  /** The page with the prices. */
  services: {
    title: string;
    intro: string;
    /** For the tab, like every `metaTitle`. The name comes after it, 64 letters in all. */
    metaTitle: string;
    metaDescription: string;
    /** Under the name of a group, what holds for all of its prices. */
    groupNotes?: Record<string, string>;
    /** Under the prices, how a job goes. */
    processTitle: string;
    process: Step[];
  };
  /** Two headings on every service page. */
  service: { questionsTitle: string; othersTitle: string };
  about: {
    title: string;
    paragraphs: string[];
    metaTitle: string;
    metaDescription: string;
    /** Under the story. Three fill a row. */
    refusalsTitle: string;
    refusals: { title: string; text: string }[];
  };
  contact: {
    /** Over the form. */
    title: string;
    metaTitle: string;
    metaDescription: string;
    /** When somebody's town isn't on the list. */
    elsewhere: string;
    /** The field for a photo. */
    photoLabel: string;
    /** The button of the form. */
    send: string;
    /** Under the form: what their number is used for. */
    privacy: string;
  };
  notFound: { title: string; text: string; home: string };
  /** On the main button. {phone} is the number. */
  call: string;
  /** The same on the bar at the foot of a phone. */
  callShort: string;
  /**
   * The button beside it. "photo" leads to the form with the photo asked first,
   * "form" to the form, and "/services" to that page.
   */
  second: { label: string; to: "photo" | "form" | `/${string}` };
  /** The small line in the footer. */
  footerLine: string;
};

export type Look = {
  /** The headline over a wide photo, or beside a tall one. */
  hero: "headline" | "split";
  /** Of the wide photo. "split" has no use for it. */
  photoShape: "21:9" | "16:9";
  /** What follows the hero on the home page. Leave one out to drop it. */
  homeOrder: ("firstAid" | "spotted" | "reviews" | "answer")[];
  /** The links in the header: a third in, or beside the number. */
  linksAlign: "start" | "end";
  /** The side of the photo beside the reviews. */
  reviewSide: "start" | "end";
  /** Drawn over the big name in the footer, on 1280 by 160, or none. It fits one word in one font. */
  footerLine: string | null;
  /** "tinted" is the ground of a pressed or chosen thing, pale by day and deep at night. */
  footerTone: "dark" | "plain" | "tinted";
  /** "system" follows the visitor's device. */
  mode: "system" | "light" | "dark";
  /** For the picture shown when the link is shared and for the icon, as hex. */
  share: { background: string; foreground: string };
};
