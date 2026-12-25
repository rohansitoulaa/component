import { scaleStroke } from "./drawing";

/* Puts another line width into code that is already written and coloured, so
   that a new width costs next to nothing. */

/** Every line width in a file, a list when it moves. */
const widths = /(?<=\bstrokeWidth(?:=|: ))(?:"[\d.]+"|[\d.]+|\[[^\]]*\])/g;

type Edit = { at: number; length: number; text: string };

function getEdits(code: string, ratio: number): Edit[] {
  return [...code.matchAll(widths)].flatMap((value) =>
    [...value[0].matchAll(/[\d.]+/g)].map((number) => ({
      at: value.index + number.index,
      length: number[0].length,
      text: String(scaleStroke(number[0], ratio)),
    })),
  );
}

function apply(text: string, edits: readonly Edit[]) {
  let result = "";
  let done = 0;
  for (const { at, length, text: width } of edits) {
    result += text.slice(done, at) + width;
    done = at + length;
  }
  return result + text.slice(done);
}

/** `html` is the same code, coloured. */
export function scaleStrokes(
  { code, html }: { code: string; html?: string },
  ratio: number,
) {
  if (ratio === 1) return { code, html };
  const edits = getEdits(code, ratio);
  if (html === undefined) return { code: apply(code, edits), html };

  // Where each number is in the HTML: past the tags, an entity being a letter.
  const moved: Edit[] = [];
  let position = 0;
  for (const { 0: piece, index } of html.matchAll(/<[^>]*>|&[^;]+;|[^<&]+/g)) {
    if (piece.startsWith("<")) continue;
    const length = piece.startsWith("&") ? 1 : piece.length;
    while (edits[moved.length]?.at < position + length) {
      const edit = edits[moved.length];
      moved.push({ ...edit, at: index + edit.at - position });
    }
    position += length;
  }
  return { code: apply(code, edits), html: apply(html, moved) };
}
