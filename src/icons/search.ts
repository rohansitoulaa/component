import { fillers, likePhrases, toStem, toWords } from "../registry/search";

/* Runs in the browser over the whole wall and behind /r/icons.json, so both
   give the same order. Nothing here may need the server. */

/** What an icon is searched by. */
export type Searchable = {
  /** What it is called. The first one is its own, before what others say. */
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

/**
 * What people type for something the libraries have another name for: the
 * names, best first.
 */
const synonyms: Record<string, string[]> = {
  about: ["info"],
  account: ["user", "circle user", "square user"],
  add: ["plus", "circle plus", "square plus"],
  address: ["map pin", "home"],
  approved: ["check", "circle check", "badge check"],
  attachment: ["paperclip", "link"],
  aubergine: ["eggplant"],
  avatar: ["user", "circle user"],
  award: ["trophy", "medal", "badge"],
  bin: ["trash"],
  bug: ["bug", "ladybug"],
  buy: ["shopping cart", "shopping bag", "credit card"],
  call: ["phone call", "phone"],
  cancel: ["x", "circle x", "ban"],
  cart: ["shopping cart", "basket"],
  cash: ["banknote", "banknotes", "coins", "wallet"],
  celebrate: ["party popper"],
  cellphone: ["phone", "smartphone"],
  chat: ["message circle", "message square", "messages square"],
  checkout: ["shopping cart", "credit card"],
  cinema: ["film", "movie"],
  clear: ["x", "eraser"],
  close: ["x", "circle x", "square x"],
  cog: ["settings"],
  comment: ["message circle", "message square"],
  complete: ["check", "circle check"],
  configure: ["settings", "sliders"],
  confirm: ["check", "circle check", "thumbs up"],
  contact: ["mail", "phone", "contact", "at sign"],
  cooker: ["stove"],
  danger: [
    "triangle alert",
    "octagon alert",
    "circle alert",
    "badge alert",
    "alert",
  ],
  dashboard: ["layout dashboard", "gauge"],
  date: ["calendar", "calendar days"],
  delete: ["trash"],
  developer: ["code", "terminal"],
  directions: ["directions", "signpost", "route", "map"],
  dismiss: ["x", "circle x"],
  doctor: ["stethoscope"],
  document: ["file", "file text"],
  done: ["check", "circle check", "check check"],
  edit: ["pencil", "pen", "square pen", "file pen"],
  email: ["mail", "at sign"],
  error: [
    "circle alert",
    "triangle alert",
    "octagon alert",
    "circle x",
    "badge alert",
    "alert",
  ],
  event: ["calendar", "calendar days"],
  exit: ["log out", "door open"],
  export: ["upload", "share", "external link"],
  failed: ["circle x", "x", "circle alert", "triangle alert"],
  failure: ["circle x", "x", "circle alert", "triangle alert"],
  faq: ["circle help", "question mark"],
  favorite: ["heart", "star"],
  favourite: ["heart", "star"],
  finished: ["check", "circle check", "flag"],
  football: ["soccer"],
  garbage: ["trash"],
  gear: ["settings"],
  goal: ["target", "dartboard", "trophy"],
  growth: ["trending up", "chart line", "sprout"],
  hoover: ["vacuum"],
  idea: ["lightbulb"],
  important: ["circle alert", "triangle alert", "badge alert", "star"],
  inbox: ["inbox", "mail", "mailbox"],
  incorrect: ["x", "circle x"],
  invalid: ["circle alert", "circle x"],
  kebab: ["more vertical", "more horizontal", "menu"],
  lift: ["elevator"],
  location: ["map pin", "locate"],
  login: ["log in"],
  logout: ["log out"],
  lorry: ["truck"],
  magic: ["wand", "wand sparkle", "sparkles"],
  magnifier: ["search"],
  mobile: ["smartphone", "phone"],
  modify: ["pencil", "square pen", "pen"],
  money: [
    "banknote",
    "coins",
    "circle dollar sign",
    "currency dollar",
    "wallet",
  ],
  new: ["plus", "circle plus", "sparkles"],
  no: ["x", "ban", "circle x"],
  notification: ["bell", "bell ring"],
  ok: ["check", "thumbs up", "circle check"],
  paste: ["clipboard", "clipboard paste"],
  payment: ["credit card", "wallet"],
  people: ["users", "users round"],
  person: ["user", "user round"],
  petrol: ["fuel"],
  photo: ["image", "camera"],
  picture: ["image", "photo frame"],
  place: ["map pin", "map"],
  plaster: ["bandage"],
  preferences: ["settings", "sliders"],
  present: ["gift"],
  price: ["tag", "circle dollar sign", "currency dollar", "badge percent"],
  print: ["printer"],
  privacy: ["shield", "lock", "eye off"],
  problem: ["triangle alert", "circle alert", "badge alert", "alert"],
  profile: ["user", "circle user", "id card"],
  rating: ["star"],
  register: ["user plus", "log in"],
  reload: ["refresh", "rotate cw"],
  remove: ["trash", "x", "minus", "circle minus"],
  repair: ["wrench", "hammer", "screwdriver"],
  report: ["file chart line", "file chart", "flag", "clipboard list"],
  review: ["star", "message square"],
  rubbish: ["trash"],
  schedule: ["calendar", "calendar clock", "clock"],
  shop: ["store", "shopping bag", "shopping cart"],
  signin: ["log in"],
  signout: ["log out"],
  signup: ["user plus"],
  spanner: ["wrench"],
  speech: ["message circle", "mic"],
  stats: ["chart line", "chart column", "chart bar", "chart pie"],
  statistics: ["chart line", "chart column", "chart bar", "chart pie"],
  success: ["circle check", "check", "badge check", "check check"],
  support: ["circle help", "headset", "lifebuoy"],
  tablet: ["tablet", "tablet smartphone"],
  team: ["users", "users round"],
  telephone: ["phone"],
  telly: ["tv"],
  theme: ["palette", "sun moon", "contrast"],
  tick: ["check", "circle check"],
  time: ["clock", "timer"],
  tip: ["lightbulb", "info"],
  torch: ["flashlight"],
  unlock: ["lock open", "lock keyhole open"],
  urgent: ["siren", "triangle alert", "circle alert", "badge alert"],
  verified: ["badge check", "shield check", "check"],
  warning: [
    "triangle alert",
    "circle alert",
    "octagon alert",
    "badge alert",
    "alert",
  ],
  wastebasket: ["trash"],
  website: ["globe", "link"],
  write: ["pencil", "pen", "square pen"],
  wrong: ["x", "circle x"],
  yes: ["check", "thumbs up"],
  zoom: ["zoom in", "zoom out", "search"],
};

/** Say nothing here, where everything is an animated icon. */
const obvious = new Set(["animated", "button", "icon", "icons", "svg"]);

/** Fillers in a sentence, but half of what "arrow up" or "wifi off" says. */
const directions = new Set(["in", "off", "on", "out", "over", "up"]);

/** How well a word fits, best first. */
const fit = {
  exactName: 0,
  // "bin" for something called trash.
  otherName: 0.8,
  nameStart: 1,
  nameWord: 2,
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

const toPhrase = (words: readonly string[]) => words.map(toKey).join(" ");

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
    phrases: nameWords.map((name) => `${toPhrase(name)} `),
    ownWords: nameWords[0] ?? [],
    ownKeys: new Set(nameWords[0]?.map(toKey)),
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
  const other = others.findIndex((name) => icon.phrases.includes(`${name} `));
  // The first ones say it best, but none is as far off as the next kind.
  if (other !== -1) return fit.otherName + other / 100;
  if (icon.startKeys.has(key)) return fit.nameStart;
  if (icon.nameKeys.has(key)) return fit.nameWord;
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
      (name) => toPhrase(toWords(name)),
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

const isVowel = (letter: string) => "aeiouy".includes(letter);

/**
 * How far apart two spellings are. A letter left out, doubled or swapped with
 * the next one, and a wrong vowel, are the slips people make most.
 */
function getDistance(typed: string, word: string) {
  let beforeLast: number[] = [];
  let last = Array.from({ length: word.length + 1 }, (_, index) => index);
  for (let i = 1; i <= typed.length; i++) {
    const [letter, previous] = [typed[i - 1], typed[i - 2]];
    const row = [i * otherSlip];
    for (let j = 1; j <= word.length; j++) {
      const meant = word[j - 1];
      const isClose = isVowel(letter) && isVowel(meant);
      const wrong = letter === meant ? 0 : isClose ? 1 : otherSlip;
      row[j] = Math.min(
        last[j - 1] + wrong,
        row[j - 1] + 1,
        last[j] + (letter === previous ? 1 : otherSlip),
      );
      if (letter === word[j - 2] && previous === meant) {
        row[j] = Math.min(row[j], beforeLast[j - 2] + 1);
      }
    }
    [beforeLast, last] = [last, row];
  }
  return last[word.length];
}

const otherSlip = 1.2;

/** Short words have too many neighbours to guess more than one slip. */
function getLimit({ length }: string) {
  if (length < 4) return 0;
  return length < 6 ? otherSlip : otherSlip + 1;
}

type Vocabulary = Map<string, { isName: boolean; count: number }>;

/** The words nearest to a misspelt one, best first. */
function getNearest(typed: string, vocabulary: Vocabulary, limit: number) {
  return [...vocabulary]
    .flatMap(([word, use]) => {
      if (word.length < 3 || word.length > typed.length + limit) return [];
      const start = word.slice(0, typed.length);
      const distance = Math.min(
        getDistance(typed, word),
        // It may be half typed as well.
        typed.length > 4 ? getDistance(typed, start) + 0.5 : Infinity,
      );
      if (distance > limit) return [];
      return { word, ...use, far: distance + (word[0] === typed[0] ? 0 : 0.5) };
    })
    .sort(
      (a, b) =>
        a.far - b.far ||
        Number(b.isName) - Number(a.isName) ||
        b.count - a.count ||
        (a.word < b.word ? -1 : 1),
    )
    .map(({ word }) => word);
}

/**
 * Prepares icons for searching and returns the search. Best first: the exact
 * name, a name that starts with the word, a word of the name, the search
 * words, the category. Of icons that rank the same, those with the word in
 * their own name come first, and then the order is alphabetical. An empty
 * query returns everything in the order it came. Only when nothing matches, the
 * nearest spelling is searched instead.
 */
export function createIconSearch<T>(
  items: readonly T[],
  getSearchable: (item: T) => Searchable,
) {
  const icons = items.map((item) => {
    const searchable = getSearchable(item);
    return { item, name: searchable.names[0], ...prepare(searchable) };
  });

  let vocabulary: Vocabulary | undefined;

  /** Every word that finds something. Made when the first guess needs it. */
  function getVocabulary() {
    if (vocabulary) return vocabulary;
    const words: Vocabulary = new Map();
    function add(word: string, isName: boolean) {
      const use = words.get(word) ?? { isName: false, count: 0 };
      words.set(word, { isName: use.isName || isName, count: use.count + 1 });
    }
    for (const { nameWords, searchWords, categoryWords } of icons) {
      for (const word of nameWords) add(word, true);
      for (const word of [...searchWords, ...categoryWords]) add(word, false);
    }
    for (const word of [...Object.keys(synonyms), ...Object.keys(american)]) {
      if (!words.has(word) && findExact(word).length > 0) add(word, false);
    }
    for (const word of fillers) words.delete(word);
    return (vocabulary = words);
  }

  function findExact(query: string): T[] {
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
        isOwn: terms.some(
          ({ word, key }) =>
            icon.ownKeys.has(key) || isHalfOf(icon.ownWords, word),
        ),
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
          Number(b.isOwn) - Number(a.isOwn) ||
          (a.icon.name < b.icon.name ? -1 : 1),
      )
      .map(({ icon }) => icon.item);
  }

  function search(query: string): T[] {
    if (query.trim() === "") return [...items];
    const found = findExact(query);
    if (found.length > 0) return found;
    const words = toTerms(query).terms.map(({ word }) => word);
    const meant = words.map((word) =>
      // Spelt well, and still nothing here has that name.
      word in synonyms
        ? word
        : (getNearest(word, getVocabulary(), getLimit(word))[0] ?? word),
    );
    return findExact(meant.join(" "));
  }

  /**
   * Up to six words that find something and are near to a query that finds
   * nothing. It looks further than the search dares to.
   */
  function suggest(query: string): string[] {
    const near = toTerms(query).terms.flatMap(({ word }) =>
      getNearest(word, getVocabulary(), getLimit(word) * 1.5),
    );
    const byKey = new Map(near.toReversed().map((word) => [toKey(word), word]));
    return [...byKey.values()].reverse().slice(0, 6);
  }

  return Object.assign(search, { suggest });
}
