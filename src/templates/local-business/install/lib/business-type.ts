import type {
  Photo,
  Question,
  Site,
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
  /** Shown under "What have you spotted?" on the home page. Three to six in all. */
  onHome?: boolean;
  /** Without this it has no page of its own, only a line in the price list. */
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

export type Business = Site & {
  area: {
    yard: { label: string; x: number; y: number };
    places: {
      name: string;
      x: number;
      y: number;
      road?: string;
      line: string;
    }[];
    /** The drawn country with the roads above, or a picture of a real map, 4 by 3. */
    map: "drawing" | Photo;
  };
  people: { name: string; role: string }[];
  services: Service[];
  photos: { hero: Photo; spotted: Photo; process: Photo; about: Photo };
  license?: string;
  copy: Copy;
  look: Look;
};

export type Copy = {
  /** The names of the pages in the header and footer. */
  nav: { services: string; about: string; contact: string };
  home: {
    title: string;
    description: string;
    metaDescription: string;
    firstAid: { title: string; text?: string; steps: Step[] };
    spottedTitle: string;
    reviewsTitle: string;
  };
  services: {
    title: string;
    intro: string;
    metaTitle: string;
    metaDescription: string;
    /** Under the name of a group, what holds for all of its prices. */
    groupNotes?: Record<string, string>;
    processTitle: string;
    process: Step[];
  };
  service: { questionsTitle: string; othersTitle: string };
  about: {
    title: string;
    paragraphs: string[];
    metaTitle: string;
    metaDescription: string;
    refusalsTitle: string;
    refusals: { title: string; text: string }[];
  };
  contact: {
    title: string;
    metaTitle: string;
    metaDescription: string;
    elsewhere: string;
    photoLabel: string;
    send: string;
    /** Under the form: what their number is used for. */
    privacy: string;
  };
  notFound: { title: string; text: string; home: string };
  /** On the main button. {phone} is the number. */
  call: string;
  callShort: string;
  sendPhoto: string;
  footerLine: string;
};

export type Look = {
  hero: "headline" | "split";
  photoShape: "21:9" | "16:9";
  homeOrder: ("firstAid" | "spotted" | "reviews" | "answer")[];
  linksAlign: "start" | "end";
  reviewSide: "start" | "end";
  /** Over the big name in the footer, on 1280 by 160. */
  footerLine: string | null;
  /** "tinted" is the ground of a pressed or chosen thing, pale by day and deep at night. */
  footerTone: "dark" | "plain" | "tinted";
  mode: "system" | "light" | "dark";
  /** For the picture shown when the link is shared, as hex. */
  share: { background: string; foreground: string };
};
