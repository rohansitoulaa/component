import type { NoteRow } from "./data/types";

const numbers = "no one two three four five six seven eight nine ten".split(
  " ",
);

/** "four", and "12" from eleven on. */
export const inWords = (count: number) =>
  numbers[count] ?? count.toLocaleString("en");

export const capitalize = (text: string) =>
  text.slice(0, 1).toUpperCase() + text.slice(1);

/** "one note", "five notes". */
export const countWords = (count: number, one: string, many = `${one}s`) =>
  `${inWords(count)} ${count === 1 ? one : many}`;

/** "1 note", "1,204 notes". */
export const countFigures = (count: number, one: string, many = `${one}s`) =>
  `${count.toLocaleString("en")} ${count === 1 ? one : many}`;

/** Enough to say that one isn't finished. Only a letter to it says more. */
export const isEmail = (text: string) =>
  text.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

export const getPhoneHref = (phone: string) =>
  `tel:${phone.replaceAll(/[^\d+]/g, "")}`;

export const getFirstName = (name: string) => name.split(" ")[0];

/** Notes longer than this don't arrive. */
export const maxWords = 4000;
const maxTitle = 120;

/** The first line is the title. One that never ends is cut, and then the whole
    of it stays in the text. */
export function splitWords(words: string) {
  const [first, ...rest] = words.trim().split(/\r?\n/);
  const text = rest.join("\n").trim();
  if (first.length <= maxTitle) return { title: first.trim(), text };
  const cut = first.slice(0, maxTitle - 1);
  const end = cut.lastIndexOf(" ");
  return {
    title: `${cut.slice(0, end > 60 ? end : undefined)}…`,
    text: words.trim(),
  };
}

/** The other way round, for changing them. */
export const joinWords = ({ title, text }: Pick<NoteRow, "title" | "text">) =>
  title.endsWith("…") && text.startsWith(title.slice(0, -1))
    ? text
    : [title, text].filter(Boolean).join("\n");
