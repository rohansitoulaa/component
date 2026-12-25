import type { Meta } from "./define";

type Searchable = Pick<
  Meta,
  "title" | "description" | "category" | "subCategory" | "tags" | "whenToUse"
> & { name: string };

/** Words that ask for something without saying what. */
const fillers = new Set(
  `a about after all also am an and any anything are as at be been but by can
  could d do does for from get give good has have how i if in into is it its
  kind ll looking m made make makes me my need needs nice no of off on one or
  our out please re s should show so some someone something sort t than that
  the their them then there these they thing things this those to too up us
  use used user users using ve very want wants was we what when where which
  while who will with would you your`.split(/\s+/),
);

/** Here "like" compares or asks. It isn't the Like Button. */
const likePhrases =
  /\b(would|i'd|looks?|feels?|something|anything|just) like\b/g;

/** Matches weaker than this share of the best one are left out. */
const weakest = 0.35;
/** How much naming a category lifts what is in it. */
const inCategory = 1.5;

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
    [`${entry.category} ${entry.subCategory ?? ""}`, 3],
    [entry.description, 2],
    [entry.whenToUse.join(" "), 1],
  ];
  return fields.map(([text, weight]) => {
    const words = toWords(text);
    return { words, stems: new Set(words.map(toStem)), weight };
  });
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
     "a button that follows the mouse". It counts as a match only on its own. */
  const categories = [...new Set(entries.map(({ category }) => category))];
  const named = new Set<string>();
  const terms = asked.filter((term) => {
    const category = categories.find(
      (name) =>
        toStem(name.toLowerCase()) === toStem(term) ||
        (term === last && term.length > 2 && isStart(name, term)),
    );
    if (category) named.add(category);
    return !category;
  });

  const found = terms.map((term) => {
    const stem = toStem(term);
    const scores = indexed.map(({ fields }) =>
      fields.reduce((total, field) => {
        if (field.stems.has(stem)) return total + field.weight;
        // The last word may still be half typed.
        const begins =
          term === last && field.words.some((word) => word.startsWith(term));
        return begins ? total + field.weight / 2 : total;
      }, 0),
    );
    return { scores, share: scores.filter(Boolean).length / entries.length };
  });

  if (found.every(({ share }) => share === 0)) {
    return entries.filter(({ category }) => named.has(category));
  }

  const results = indexed.map(({ entry }, index) => {
    const matched = found.filter(({ scores }) => scores[index] > 0);
    const total = matched.reduce(
      // A rare word tells more than a frequent one.
      (sum, { scores, share }) => sum + scores[index] * Math.log(1 + 1 / share),
      0,
    );
    const lift = named.has(entry.category) ? inCategory : 1;
    return { entry, score: total * lift * (matched.length / found.length) };
  });
  const best = Math.max(...results.map(({ score }) => score));

  return results
    .filter(({ score }) => score > 0 && score >= best * weakest)
    .sort((a, b) => b.score - a.score)
    .map(({ entry }) => entry);
}
