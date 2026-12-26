import type { MetadataRoute } from "next";
import { findMadeUp, findPlaces, type Leftover } from "./find-leftovers";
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
  const { phone, email, address } = site;
  const line = address && [
    address.street,
    address.town,
    `${address.region} ${address.postalCode}`.trim(),
  ];
  return `# ${site.name}

> ${site.what}. ${intro}

## Pages

${pages.map((page) => `- [${page.title}](${toAddress(site, page.path)}): ${page.description}`).join("\n")}

## Facts

${[
  ...(phone ? [`Phone: ${phone.label}`] : []),
  ...(email ? [`Email: ${email}`] : []),
  ...(line ? [`Address: ${line.filter(Boolean).join(", ")}`] : []),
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
  const { address } = site;
  return {
    "@context": "https://schema.org",
    "@type": site.schemaType,
    "@id": toId(site),
    name: site.name,
    url: site.url,
    email: site.email || undefined,
    image: toAddress(site, image),
    telephone: site.phone?.href.replace("tel:", ""),
    address: address && {
      "@type": "PostalAddress",
      streetAddress: address.street,
      addressLocality: address.town,
      addressRegion: address.region || undefined,
      postalCode: address.postalCode || undefined,
      addressCountry: address.country,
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
    openingHoursSpecification:
      site.hours.length === 0
        ? undefined
        : site.hours.map(({ days, opens, closes }) => ({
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
  const add = (places: string | undefined, text: string): Leftover[] =>
    places ? [{ text: `${text}: ${places}`, hides: true }] : [];

  return [
    ...findMadeUp(site),
    ...add(
      site.address?.postalCode === "00000" ? "address.postalCode" : undefined,
      "A made-up postal code",
    ),
    ...add(
      site.address?.postalCode === "" ? "address.postalCode" : undefined,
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
    ...[...new Set(getPromises(site))].map((question) => ({
      text: `A promise the owner has to say yes to: "${question}"`,
      hides: true,
    })),
    ...words.flatMap((word) =>
      add(whereWord(word), `"${word}" from the example`),
    ),
    ...names.flatMap((name) => {
      const places = whereWord(name);
      const text = `"${name}" is in the example too, fine if it is true for the client: ${places}`;
      return places ? [{ text, hides: false }] : [];
    }),
    ...checks,
    ...(["phone", "email", "address"] as const)
      .filter((key) => !site[key])
      .map((key) => ({
        text: `Not known yet, so no page says it: ${key}`,
        hides: false,
      })),
    ...(site.privacyHref
      ? []
      : [{ text: "No privacy page: privacyHref", hides: false }]),
    ...(!hasForm || process.env.REQUEST_URL
      ? []
      : [
          {
            text: site.phone
              ? "REQUEST_URL isn't set, so the form tells visitors to ring"
              : "REQUEST_URL isn't set and there is no number, so nobody gets what the form sends",
            hides: false,
          },
        ]),
  ];
}
