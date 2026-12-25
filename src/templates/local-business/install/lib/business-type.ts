export type Photo = {
  /** An address, or a file in /public such as "/photos/truck.jpg". */
  src: string;
  /** What is in the picture. */
  alt: string;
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

export type Question = { question: string; answer: string };
export type Step = { when?: string; title: string; text: string };

export type Service = {
  /** The end of its address: /services/ceiling-stain. */
  slug: string;
  /** What the trade calls it. Used in the price list and in titles. */
  name: string;
  /** What the customer sees at home. The heading on its page and on the home page. */
  seen?: string;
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
    /** For search results, 70 to 160 characters. */
    description: string;
    intro: string;
    photo: Photo;
    stepsTitle: string;
    steps: Step[];
    questions: Question[];
  };
};

export type Review = {
  /** Without quote marks. */
  quote: string;
  name: string;
  /** What was done and where. */
  detail: string;
  /** The house or the work, never a face. */
  photo?: Photo;
  /** The slug of the service it is about. */
  service?: string;
  /** "made-up", or where the real one can be read and when they said yes. */
  source: "made-up" | { where: string; url?: string; allowedOn: string };
};

export type Business = {
  /** Only Magpie's preview sets this. */
  base?: string;
  name: string;
  /** The word in the footer, 3 to 16 letters. */
  shortName: string;
  /** What it is, in a few words, for titles: "Roof repairs in Marrow Creek". */
  what: string;
  /** Its own address, https://... without a slash at the end. */
  url: string;
  /** The closest type at schema.org: RoofingContractor, Plumber, Electrician. */
  schemaType: string;
  phone: { label: string; href: `tel:+${string}` };
  email: string;
  address: {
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
  hours: { days: Day[]; opens: string; closes: string }[];
  hoursLabel: string;
  /** What to say about who picks up. */
  answers: {
    /** In the first HTML, true at any hour. */
    always: string;
    open: string;
    closed: string;
    /** In the header, next to the number. {time} is when it closes. */
    openShort: string;
    closedShort: string;
  };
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
  /** The person who rings back, and the others. */
  owner: string;
  people: { name: string; role: string }[];
  services: Service[];
  reviews: Review[];
  photos: { hero: Photo; spotted: Photo; process: Photo; about: Photo };
  license?: string;
  /** Pages elsewhere that belong to the business. */
  profiles?: string[];
  privacyHref?: string;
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
  notFound: { title: string; text: string };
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
  footerTone: "dark" | "plain";
  mode: "system" | "light" | "dark";
  /** For the picture shown when the link is shared, as hex. */
  share: { background: string; foreground: string };
};
