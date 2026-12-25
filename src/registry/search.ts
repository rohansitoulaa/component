import type { Meta } from "./define";

type Searchable = Pick<
  Meta,
  "title" | "description" | "category" | "subCategory" | "tags" | "whenToUse"
> & { name: string };

/** Words that ask for something without saying what. */
export const fillers = new Set(
  `a about after all also am an and any anything are as at be been but by can
  could d do does for from get give good has have how i if in into is it its
  kind ll looking m made make makes me my need needs nice no of off on one or
  our out please re s should show so some someone something sort t than that
  the their them then there these they thing things this those to too type
  types up us use used user users using ve very want wants was we what when where which
  while who will with would you your`.split(/\s+/),
);

/** Here "like" compares or asks. It isn't the Like Button. */
const likePhrases =
  /\b(would|i'd|looks?|feels?|something|anything|just) like\b/g;

/** Matches weaker than this share of the best one are left out. */
const weakest = 0.35;
/** How much naming a category lifts what is in it. */
const inCategory = 1.5;
/** From this weight on, a field says what something is: its title and tags. */
const telling = 5;
/** Several words that are together a tag, such as "shopping cart", say more
    than the same words apart. */
const samePhrase = 2;

/**
 * What is in here goes on anything. Beside other words its name only describes:
 * "type effect", "hover effect". Alone it still names the category.
 */
const wrappers = "Effects";

/** These names are everyday words too: "order status", "no data". Like the one
    above, they only name the category when they are alone. */
const everyday = [wrappers, "Status", "Data"];

/**
 * What is in here is built from the rest, so its words describe what is inside
 * it: a header has a dropdown. It steps behind a single component unless the
 * query asks for something this large.
 */
const composites = "Sections";
/** Words that ask for a part of a page, besides the kinds of section. */
const pageWords = [
  "page",
  "section",
  "website",
  "homepage",
  "nav",
  "navbar",
  "navigation",
  "ecommerce",
  "shopping",
  "checkout",
];

/** These kinds of section are everyday words too. A "user profile" can be a
    card, so they don't ask for a section by themselves. */
const everydayKinds = ["App", "Profile", "Photos"];

/** Cuts a word down to what its forms share: sliding, slides and slide. */
function toStem(word: string) {
  let stem = word
    .replace(/^(col|fav)our/, "$1or")
    .replace(/(..)(ies|ied)$/, "$1y")
    .replace(/(s|x|z|ch|sh)es$/, "$1")
    .replace(/([^sui])s$/, "$1")
    .replace(/ification$/, "ify")
    .replace(/ation$/, "ate");
  const base = stem.replace(/(ing|ed|er)$/, "");
  if (base !== stem && base.length >= 3 && /[aeiouy]/.test(base)) {
    stem = base.replace(/([bdgmnprt])\1$/, "$1");
  }
  return stem.length > 3 ? stem.replace(/e$/, "") : stem;
}

function isStart(name: string, term: string) {
  return name.toLowerCase().startsWith(term);
}

function toWords(text: string) {
  return text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

function getFields(entry: Searchable) {
  const fields: [text: string, weight: number][] = [
    [`${entry.title} ${entry.name}`, 8],
    [entry.tags.join(" "), 5],
    // Otherwise every effect would match "hover effect".
    [
      `${entry.category === wrappers ? "" : entry.category} ${entry.subCategory ?? ""}`,
      3,
    ],
    [entry.description, 2],
    [entry.whenToUse.join(" "), 1],
  ];
  return fields.map(([text, weight]) => {
    const words = toWords(text);
    return { words, stems: new Set(words.map(toStem)), weight };
  });
}

function hasPhrase({ title, tags }: Searchable, phrase: string | undefined) {
  return [title, ...tags].some((text) => toWords(text).join(" ") === phrase);
}

/** Whether the query is this title, or more than one of it: "switches". */
function isTitle({ title }: Searchable, query: string) {
  return [query, query.replace(/s$/, ""), query.replace(/es$/, "")].includes(
    toWords(title).join(" "),
  );
}

/** Whether the words name a kind of section, or a page. */
function asksForSection(entries: readonly Searchable[], words: string[]) {
  const categories = new Set(entries.map(({ category }) => category as string));
  const kinds = entries.flatMap(({ category, subCategory }) =>
    // "Cards" is a kind of section too, but a card is a component.
    category === composites &&
    subCategory &&
    !categories.has(subCategory) &&
    !everydayKinds.includes(subCategory)
      ? [subCategory.toLowerCase()]
      : [],
  );
  const names = new Set([...pageWords, ...kinds]);
  const last = words.at(-1) ?? "";
  return (
    words.some(
      (word) => names.has(word) || names.has(word.replace(/s$/, "")),
    ) ||
    // The last word may still be half typed.
    (last.length > 3 && [...names].some((name) => name.startsWith(last)))
  );
}

/**
 * Best matches first, without the weak ones. Works with a word, a part of one
 * or a plain sentence. An empty query returns everything, and a query with
 * nothing to look for returns nothing.
 */
export function search<T extends Searchable>(
  entries: readonly T[],
  query: string,
): T[] {
  if (query.trim() === "") return [...entries];

  const words = toWords(query.toLowerCase().replaceAll(likePhrases, "$1"));
  const last = words.at(-1);
  const asked = [...new Set(words)].filter((word) => !fillers.has(word));
  const indexed = entries.map((entry) => ({ entry, fields: getFields(entry) }));

  /* The name of a category says where to look, not what for: "button" in
     "a button that follows the mouse". */
  const categories = [...new Set(entries.map(({ category }) => category))];
  const named = new Set<string>();
  const terms = asked.filter((term) => {
    const category = categories.find(
      (name) =>
        // "Navigation" is a category, and the header of a site as well.
        !pageWords.includes(name.toLowerCase()) &&
        (!everyday.includes(name) || words.length === 1) &&
        (toStem(name.toLowerCase()) === toStem(term) ||
          (term === last && term.length > 2 && isStart(name, term))),
    );
    if (category) named.add(category);
    return !category;
  });

  const found = terms.map((term) => {
    const stem = toStem(term);
    const hits = indexed.map(({ fields }) => {
      let score = 0;
      let tells = false;
      for (const field of fields) {
        // The last word may still be half typed.
        const begins =
          term === last && field.words.some((word) => word.startsWith(term));
        if (!begins && !field.stems.has(stem)) continue;
        score += field.stems.has(stem) ? field.weight : field.weight / 2;
        tells ||= field.weight >= telling;
      }
      return { score, tells };
    });
    const share = hits.filter(({ score }) => score > 0).length / entries.length;
    return { hits, share };
  });

  const phrase = words.length > 1 ? words.join(" ") : undefined;
  const wantsSection = asksForSection(entries, words);
  const askedStems = new Set(words.map(toStem));

  const results = indexed.map(({ entry }, index) => {
    const matched = found.filter(({ hits }) => hits[index].score > 0);
    const total = matched.reduce(
      // A rare word tells more than a frequent one.
      (sum, { hits, share }) =>
        sum + hits[index].score * Math.log(1 + 1 / share),
      0,
    );
    const inside = named.has(entry.category);
    // Beside a named category, a passing mention elsewhere doesn't count.
    const told = matched.filter(({ hits }) => hits[index].tells).length;
    const isPart =
      entry.category === composites &&
      !wantsSection &&
      !toWords(entry.title).every((word) => askedStems.has(toStem(word)));
    const counts = inside || named.size === 0 || (told > 0 && !isPart);
    const score = counts
      ? total *
        (inside ? inCategory : 1) *
        (matched.length / found.length) *
        (hasPhrase(entry, phrase) ? samePhrase : 1)
      : 0;
    return {
      entry,
      isNamed: isTitle(entry, words.join(" ")),
      inside,
      score,
      isPart,
      told,
      matched: matched.length,
    };
  });
  /* A section only leads when no single component answers as much of the
     query: "meet the team" is more than a card for one of them. One that was
     asked for leads unless a component answers more: a "contact person" is a
     person. Its exact title always asks for it. */
  const singles = results.filter(
    ({ entry, score }) => entry.category !== composites && score > 0,
  );
  const isBehind = (section: (typeof results)[number]) =>
    section.entry.category === composites &&
    !section.isNamed &&
    singles.some(({ told, matched }) =>
      section.isPart
        ? told >= section.told && matched >= section.matched
        : told > section.told,
    );
  const behind = new Set(results.filter(isBehind));
  const leading = results.filter((result) => !behind.has(result));
  const bestInside = Math.max(
    ...leading.map(({ inside, score }) => (inside ? score : 0)),
  );

  function pickMatches(from: typeof results, among: typeof results) {
    const best = Math.max(...among.map(({ score }) => score));
    return from
      .filter(
        ({ inside, score }) =>
          score > 0 && score >= (inside ? bestInside : best) * weakest,
      )
      .sort(
        (a, b) => Number(b.isNamed) - Number(a.isNamed) || b.score - a.score,
      )
      .map(({ entry }) => entry);
  }
  const matches = [
    ...pickMatches(leading, leading),
    ...pickMatches([...behind], results),
  ];
  if (bestInside > 0) return matches;

  /* "icon button" only names categories, Icons and Buttons, so nothing is left
     to rank by. The entry with that title is what was asked for, and so is
     Button for "button". */
  const titled = entries.filter(({ title }) => {
    const stems = toWords(title).map(toStem);
    return (
      named.size > 1 && asked.every((word) => stems.includes(toStem(word)))
    );
  });
  /* Nothing in the named category matched, so all of it follows the matches.
     An effect comes last: "a button that shakes" asks for a button. */
  const isWrapper = ({ category }: T) => category === wrappers;
  return [
    ...new Set([
      ...results.filter(({ isNamed }) => isNamed).map(({ entry }) => entry),
      ...titled,
      ...matches.filter((entry) => named.size === 0 || !isWrapper(entry)),
      ...[...named].flatMap((name) =>
        entries.filter(({ category }) => category === name),
      ),
      ...matches,
    ]),
  ];
}
