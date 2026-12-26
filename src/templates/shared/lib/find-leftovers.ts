/* What is still made up or missing, for the end of a build. For any template:
   it doesn't know what a business or an app is. */

export type Leftover = {
  text: string;
  /** It has to go before anybody uses this. It keeps a site out of search engines. */
  hides: boolean;
};

/** Numbers that are kept free for films and examples, without separators. */
const madeUpNumbers = [
  /(?<!\d)(?:1)?\d{3}55501\d\d(?!\d)/,
  // British ones, with 0 or the country code: 01632 960, 07700 900,
  // 020 7946 0 and 0808 157 0.
  /(?<!\d)(?:44|0)(?:1632960\d{3}|7700900\d{3}|2079460\d{3}|8081570\d{3})(?!\d)/,
  // The one that Germany keeps for films, in Munich: 089 99998.
  /(?<!\d)(?:490?|0)8999998\d{3}(?!\d)/,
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

const isAddress = (text: string) => /^(https?:|tel:|\/)/.test(text);

/** Phone numbers and addresses that nobody can have. */
export function findMadeUp(value: unknown): Leftover[] {
  const phones = findPlaces(
    value,
    (text) =>
      (!isAddress(text) || text.startsWith("tel:")) && isMadeUpNumber(text),
  );
  const addresses = findPlaces(value, (text) =>
    /\.example(?![\w.-])/.test(text),
  );
  return [
    ...(phones
      ? [{ text: `A made-up phone number: ${phones}`, hides: true }]
      : []),
    ...(addresses
      ? [
          {
            text: `An address that ends in .example: ${addresses}`,
            hides: true,
          },
        ]
      : []),
  ];
}

/** Said at the end of a build. */
export function getReport(
  leftovers: Leftover[],
  {
    headline = "Still from the example, or not agreed. Search engines are told to stay away until it is gone:",
    nothingLeft = "Nothing made up is left in this site.",
  }: {
    /** Over what has to go. */
    headline?: string;
    nothingLeft?: string;
  } = {},
) {
  if (leftovers.length === 0) return nothingLeft;
  const list = (hides: boolean) =>
    leftovers
      .filter((leftover) => leftover.hides === hides)
      .map(({ text }) => `  - ${text}`);
  const [made, missing] = [list(true), list(false)];
  return [
    ...(made.length > 0 ? [headline, ...made] : []),
    ...(missing.length > 0 ? ["Also look at:", ...missing] : []),
  ].join("\n");
}
