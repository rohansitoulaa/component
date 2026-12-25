import { fillers, likePhrases, toStem, toWords } from "../registry/search";

/* Runs in the browser over the whole wall and behind /r/icons.json, so both
   give the same order. Nothing here may need the server. */

/** What an icon is searched by. */
export type Searchable = {
  /** What it is called. More than one when several libraries draw it. */
  names: readonly string[];
  /** Other words for it. */
  words: readonly string[];
  category: string;
};

/** British words the libraries write the American way. */
const american: Record<string, string> = {
  aeroplane: "airplane",
  aluminium: "aluminum",
  analogue: "analog",
  armour: "armor",
  catalogue: "catalog",
  centre: "center",
  cheque: "check",
  dialogue: "dialog",
  fibre: "fiber",
  grey: "gray",
  harbour: "harbor",
  jewellery: "jewelry",
  licence: "license",
  litre: "liter",
  metre: "meter",
  mould: "mold",
  moustache: "mustache",
  neighbour: "neighbor",
  plough: "plow",
  programme: "program",
  pyjamas: "pajamas",
  theatre: "theater",
  tyre: "tire",
};

/** What people may call something the libraries have another word for. */
const synonyms: Record<string, string[]> = {
  aubergine: ["eggplant"],
  basket: ["cart"],
  bin: ["trash"],
  cellphone: ["phone"],
  cinema: ["film", "movie"],
  cog: ["settings"],
  cooker: ["stove"],
  favorite: ["heart", "star"],
  favourite: ["heart", "star"],
  football: ["soccer"],
  garbage: ["trash"],
  gear: ["settings"],
  hoover: ["vacuum"],
  lift: ["elevator"],
  lorry: ["truck"],
  magnifier: ["search"],
  mobile: ["phone", "smartphone"],
  petrol: ["fuel"],
  plaster: ["bandage"],
  rubbish: ["trash"],
  spanner: ["wrench"],
  telephone: ["phone"],
  telly: ["tv"],
  torch: ["flashlight"],
  wastebasket: ["trash"],
};

/** Say nothing here, where everything is an animated icon. */
const obvious = new Set(["animated", "button", "icon", "icons", "svg"]);

/** Fillers in a sentence, but half of what "arrow up" or "wifi off" says. */
const directions = new Set(["in", "off", "on", "out", "over", "up"]);

/** How well a word fits, best first. */
const fit = {
  exactName: 0,
  nameStart: 1,
  nameWord: 2,
  // "bin" for something called trash.
  otherName: 2.5,
  searchWord: 3,
  // The last word may still be half typed.
  halfNameStart: 4,
  halfNameWord: 5,
  halfSearchWord: 6,
  category: 7,
  halfCategory: 8,
};

const keys = new Map<string, string>();

/** What the forms and spellings of a word share. */
function toKey(word: string) {
  let key = keys.get(word);
  if (key === undefined) {
    key = toStem(american[word] ?? word).replace(/(\w{3})is$/, "$1iz");
    // Queries come from outside, so this can't keep growing.
    if (keys.size > 20_000) keys.clear();
    keys.set(word, key);
  }
  return key;
}

function isHalfOf(words: readonly string[], term: string) {
  return words.some((word) => word.startsWith(term));
}

function prepare({ names, words, category }: Searchable) {
  const nameWords = names.map(toWords);
  const starts = nameWords.flatMap((name) => name.slice(0, 1));
  const searchWords = words.flatMap(toWords);
  const categoryWords = toWords(category);
  return {
    joined: nameWords.map((name) => name.join("")),
    phrases: nameWords.map((name) => `${name.map(toKey).join(" ")} `),
    starts,
    startKeys: new Set(starts.map(toKey)),
    nameWords: nameWords.flat(),
    nameKeys: new Set(nameWords.flat().map(toKey)),
    searchWords,
    searchKeys: new Set(searchWords.map(toKey)),
    categoryWords,
    categoryKeys: new Set(categoryWords.map(toKey)),
  };
}

type Prepared = ReturnType<typeof prepare>;
type Term = { word: string; key: string; others: string[]; isLast: boolean };

function rankTerm(icon: Prepared, { word, key, others, isLast }: Term) {
  if (icon.startKeys.has(key)) return fit.nameStart;
  if (icon.nameKeys.has(key)) return fit.nameWord;
  if (others.some((other) => icon.phrases.includes(`${other} `))) {
    return fit.otherName;
  }
  if (
    icon.searchKeys.has(key) ||
    others.some(
      (other) => icon.nameKeys.has(other) || icon.searchKeys.has(other),
    )
  ) {
    return fit.searchWord;
  }
  if (isLast) {
    if (isHalfOf(icon.starts, word)) return fit.halfNameStart;
    if (isHalfOf(icon.nameWords, word)) return fit.halfNameWord;
    if (isHalfOf(icon.searchWords, word)) return fit.halfSearchWord;
  }
  if (icon.categoryKeys.has(key)) return fit.category;
  if (isLast && isHalfOf(icon.categoryWords, word)) return fit.halfCategory;
  return undefined;
}

function toTerms(query: string) {
  const text = query.toLowerCase().replaceAll(likePhrases, "$1");
  const words = [...new Set(toWords(text))];
  const isSentence = words.some(
    (word) => fillers.has(word) && !directions.has(word),
  );
  const isAsked = (word: string) =>
    !obvious.has(word) &&
    (!fillers.has(word) || (directions.has(word) && !isSentence));

  const last = toWords(text).at(-1);
  const toTerm = (word: string): Term => ({
    word,
    key: toKey(word),
    others: (synonyms[word] ?? synonyms[word.replace(/s$/, "")] ?? []).map(
      toKey,
    ),
    isLast: word === last,
  });
  const asked = words.filter(isAsked);
  return {
    // "x", "at" and "button" are icons too when nothing else is asked for.
    terms: (asked.length > 0 ? asked : words).map(toTerm),
    hints: isSentence
      ? words.filter((word) => directions.has(word)).map(toTerm)
      : [],
  };
}

/**
 * Prepares icons for searching and returns the search. Best first: the exact
 * name, a name that starts with the word, a word of the name, the search
 * words, the category. What ranks the same is in alphabetical order. An empty
 * query returns everything in the order it came.
 */
export function createIconSearch<T>(
  items: readonly T[],
  getSearchable: (item: T) => Searchable,
) {
  const icons = items.map((item) => {
    const searchable = getSearchable(item);
    return { item, name: searchable.names[0], ...prepare(searchable) };
  });

  return function search(query: string): T[] {
    if (query.trim() === "") return [...items];
    const { terms, hints } = toTerms(query);
    if (terms.length === 0) return [];
    const joined = terms.map(({ word }) => word).join("");
    const phrase = `${terms.map(({ key }) => key).join(" ")} `;

    const matches = icons.flatMap((icon) => {
      const isSame = icon.joined.includes(joined);
      const ranks = terms.flatMap((term) => rankTerm(icon, term) ?? []);
      if (ranks.length === 0 && !isSame) return [];

      let rank = ranks.reduce((sum, value) => sum + value, 0) / terms.length;
      if (isSame) rank = fit.exactName;
      else if (icon.phrases.includes(phrase)) rank = fit.exactName + 0.5;
      else if (icon.phrases.some((name) => name.startsWith(phrase))) {
        rank = fit.nameStart;
      }
      return {
        icon,
        rank,
        count: isSame ? terms.length : ranks.length,
        hinted: hints.filter(({ key }) => icon.nameKeys.has(key)).length,
      };
    });

    const most = Math.max(0, ...matches.map(({ count }) => count));
    return matches
      .filter(({ count }) => count * 2 > most)
      .sort(
        (a, b) =>
          b.count - a.count ||
          b.hinted - a.hinted ||
          a.rank - b.rank ||
          (a.icon.name < b.icon.name ? -1 : 1),
      )
      .map(({ icon }) => icon.item);
  };
}
