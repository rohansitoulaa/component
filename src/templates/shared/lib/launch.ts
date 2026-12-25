import type { MetadataRoute } from "next";
import type { Site } from "./site-type";

/* What search engines and assistants read, and what has to go before they may.
   Only for the server: it reads the whole file about the business. */

function toAddress({ url }: Pick<Site, "url">, path: string) {
  return path.startsWith("/") ? url + (path === "/" ? "" : path) : path;
}

export type Page = { path: string; title: string; description: string };

export function getSitemap(
  site: Pick<Site, "url">,
  paths: string[],
): MetadataRoute.Sitemap {
  return paths.map((path) => ({ url: toAddress(site, path) }));
}

/**
 * Everything may be read, also before the launch. A page that can't be read
 * can't say `noindex` either.
 */
export function getRobots(site: Pick<Site, "url">): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: toAddress(site, "/sitemap.xml"),
  };
}

/** The site in plain words, for assistants. */
export function getLlmsText(
  site: Pick<
    Site,
    "name" | "what" | "url" | "phone" | "email" | "address" | "hoursLabel"
  >,
  { intro, pages, facts }: { intro: string; pages: Page[]; facts: string[] },
) {
  const { street, town, region, postalCode } = site.address;
  return `# ${site.name}

> ${site.what}. ${intro}

## Pages

${pages.map((page) => `- [${page.title}](${toAddress(site, page.path)}): ${page.description}`).join("\n")}

## Facts

${[
  `Phone: ${site.phone.label}`,
  `Email: ${site.email}`,
  `Address: ${[street, town, `${region} ${postalCode}`.trim()].filter(Boolean).join(", ")}`,
  `Hours: ${site.hoursLabel}`,
  ...facts,
]
  .map((fact) => `- ${fact}`)
  .join("\n")}
`;
}

/** Search data has no "every year", so "12-25" is this year's and the next. */
function getDates(date: string) {
  if (date.length === 10) return [date];
  const year = new Date().getUTCFullYear();
  return [`${year}-${date}`, `${year + 1}-${date}`].filter((full) => {
    // The 29th of February isn't in every year.
    const day = new Date(`${full}T00:00Z`);
    return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(full);
  });
}

const toId = (site: Pick<Site, "url">) => `${site.url}/#business`;
const toCity = (name: string) => ({ "@type": "City", name });

/**
 * The business for search engines. Reviews are never in it: Google doesn't
 * allow a business to mark up reviews on its own site.
 */
export function getBusinessData(
  site: Pick<
    Site,
    | "schemaType"
    | "name"
    | "url"
    | "email"
    | "phone"
    | "address"
    | "hours"
    | "closedOn"
    | "geo"
    | "profiles"
  >,
  {
    image,
    towns,
    ...extra
  }: { image: string; towns?: string[] } & Record<string, unknown>,
) {
  const { street, town, region, postalCode, country } = site.address;
  return {
    "@context": "https://schema.org",
    "@type": site.schemaType,
    "@id": toId(site),
    name: site.name,
    url: site.url,
    email: site.email,
    image: toAddress(site, image),
    telephone: site.phone.href.replace("tel:", ""),
    address: {
      "@type": "PostalAddress",
      streetAddress: street,
      addressLocality: town,
      addressRegion: region || undefined,
      postalCode: postalCode || undefined,
      addressCountry: country,
    },
    specialOpeningHoursSpecification: site.closedOn
      ?.flatMap(getDates)
      .map((date) => ({
        "@type": "OpeningHoursSpecification",
        validFrom: date,
        validThrough: date,
        opens: "00:00",
        closes: "00:00",
      })),
    openingHoursSpecification: site.hours.map(({ days, opens, closes }) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: days,
      // The same time twice would say that it is shut.
      ...(opens === closes
        ? { opens: "00:00", closes: "23:59" }
        : { opens, closes }),
    })),
    areaServed: towns?.map(toCity),
    geo: site.geo && {
      "@type": "GeoCoordinates",
      latitude: site.geo.lat,
      longitude: site.geo.lng,
    },
    sameAs: site.profiles,
    ...extra,
  };
}

/** One service. It has no price, because "from" isn't an offer. */
export function getServiceData(
  site: Pick<Site, "url">,
  {
    path,
    towns,
    ...service
  }: { name: string; description: string; path: string; towns: string[] },
) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    ...service,
    url: toAddress(site, path),
    areaServed: towns.map(toCity),
    provider: { "@id": toId(site) },
  };
}

/** For a script element. A "<" in a text can't end it. */
export function toJsonLd(data: object) {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

export type Leftover = {
  text: string;
  /** It keeps the site out of search engines until it is gone. */
  hides: boolean;
};

/** Numbers that are kept free for films and examples, without separators. */
const madeUpNumbers = [
  /(?<!\d)(?:1)?\d{3}55501\d\d(?!\d)/,
  // British ones, with 0 or the country code: 01632 960, 07700 900,
  // 020 7946 0 and 0808 157 0.
  /(?<!\d)(?:44|0)(?:1632960\d{3}|7700900\d{3}|2079460\d{3}|8081570\d{3})(?!\d)/,
];

const isMadeUpNumber = (text: string) => {
  const digits = text.replaceAll(/(?<=[\d(+])[\s().\-\u00a0]+(?=[\d(])/g, "");
  return madeUpNumbers.some((number) => number.test(digits));
};

/** Every text in the file about the business, with its place in it. */
function getTexts(value: unknown, place = ""): [place: string, text: string][] {
  if (typeof value === "string") return [[place, value]];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, inside]) =>
    getTexts(inside, place ? `${place}.${key}` : key),
  );
}

/**
 * Where a text fits, as "copy.home.title". The first three places, because the
 * others follow from the same edit.
 */
export function findPlaces(value: unknown, test: (text: string) => boolean) {
  const places = getTexts(value).flatMap(([place, text]) =>
    test(text) ? place : [],
  );
  if (places.length === 0) return undefined;
  const more = places.length - 3;
  return places.slice(0, 3).join(", ") + (more > 0 ? ` and ${more} more` : "");
}

/** The file without the addresses of photos that somebody picked. */
function leaveOutChosen(value: unknown): unknown {
  if (typeof value !== "object" || value === null) return value;
  if ("chosen" in value && value.chosen) return undefined;
  return Object.fromEntries(
    Object.entries(value).map(([key, one]) => [key, leaveOutChosen(one)]),
  );
}

/** The questions somebody marked as a promise. */
function getPromises(value: unknown): string[] {
  if (typeof value !== "object" || value === null) return [];
  if ("promise" in value && "question" in value) return [`${value.question}`];
  return Object.values(value).flatMap(getPromises);
}

/**
 * What is still made up or missing, for the one who builds the site. `words`
 * are from the example and keep the site hidden. `names` are too, but a client
 * can have the same one, so they are only listed. `checks` is what only this
 * trade needs. A site that takes bookings somewhere else has no form.
 */
export function getLeftovers(
  site: Site,
  {
    words,
    names = [],
    checks = [],
    hasForm = true,
  }: {
    words: string[];
    names?: string[];
    checks?: Leftover[];
    hasForm?: boolean;
  },
): Leftover[] {
  const where = (test: (text: string) => boolean) => findPlaces(site, test);
  const whereWord = (word: string) =>
    where((text) => new RegExp(`\\b${word}\\b`, "i").test(text));
  const isAddress = (text: string) => /^(https?:|tel:|\/)/.test(text);
  const add = (places: string | undefined, text: string): Leftover[] =>
    places ? [{ text: `${text}: ${places}`, hides: true }] : [];

  return [
    ...add(
      where(
        (text) =>
          (!isAddress(text) || text.startsWith("tel:")) && isMadeUpNumber(text),
      ),
      "A made-up phone number",
    ),
    ...add(
      where((text) => /\.example(?![\w.-])/.test(text)),
      "An address that ends in .example",
    ),
    ...add(
      site.address.postalCode === "00000" ? "address.postalCode" : undefined,
      "A made-up postal code",
    ),
    ...add(
      site.address.postalCode === "" ? "address.postalCode" : undefined,
      "No postal code",
    ),
    ...add(
      findPlaces(leaveOutChosen(site), (text) =>
        text.includes("images.unsplash.com"),
      ),
      "A sample photo from Unsplash. Use the client's own, or pick one and mark it `chosen: true`",
    ),
    ...add(
      site.reviews
        .flatMap(({ source, name }) => (source === "made-up" ? name : []))
        .join(", ") || undefined,
      "A made-up review, which a production build leaves out",
    ),
    ...getPromises(site).map((question) => ({
      text: `A promise the owner has to say yes to: "${question}"`,
      hides: true,
    })),
    ...words.flatMap((word) =>
      add(whereWord(word), `"${word}" from the example`),
    ),
    ...names.flatMap((name) => {
      const places = whereWord(name);
      const text = `"${name}" is a name in the example, fine if it is the client's: ${places}`;
      return places ? [{ text, hides: false }] : [];
    }),
    ...checks,
    ...(site.privacyHref
      ? []
      : [{ text: "No privacy page: privacyHref", hides: false }]),
    ...(!hasForm || process.env.REQUEST_URL
      ? []
      : [
          {
            text: "REQUEST_URL isn't set, so the form tells visitors to ring",
            hides: false,
          },
        ]),
  ];
}

/** Said at the end of a build. */
export function getReport(leftovers: Leftover[]) {
  if (leftovers.length === 0) return "Nothing made up is left in this site.";
  const list = (hides: boolean) =>
    leftovers
      .filter((leftover) => leftover.hides === hides)
      .map(({ text }) => `  - ${text}`);
  const [made, missing] = [list(true), list(false)];
  return [
    ...(made.length > 0
      ? [
          "Still from the example, or not agreed. Search engines are told to stay away until it is gone:",
          ...made,
        ]
      : []),
    ...(missing.length > 0 ? ["Also look at:", ...missing] : []),
  ].join("\n");
}
