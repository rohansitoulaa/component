import type { IconCode } from "./load";

export type CopyResult = "copied" | "refused" | "noCode" | "replaced";

/**
 * Puts code on the clipboard. When it still has to load, the write starts at
 * once with a promise: Safari only allows it during the click itself.
 */
export async function copyCode(
  ready: IconCode | undefined,
  load: () => Promise<IconCode>,
  isLatest: () => boolean,
): Promise<CopyResult> {
  if (ready) {
    try {
      await navigator.clipboard.writeText(ready.file.code);
    } catch {
      return isLatest() ? "refused" : "replaced";
    }
    return isLatest() ? "copied" : "replaced";
  }

  const code = load().then(({ file }) => file.code);
  /** A slow answer must not replace what was copied after it. */
  const text = code.then((value) => {
    if (!isLatest()) throw new Error("Something else was copied since");
    return value;
  });
  const blob = text.then((value) => new Blob([value], { type: "text/plain" }));
  // The browser may turn the write down without waiting for the text.
  blob.catch(() => undefined);
  let write: Promise<void>;
  try {
    write =
      typeof ClipboardItem === "undefined"
        ? text.then((value) => navigator.clipboard.writeText(value))
        : navigator.clipboard.write([
            new ClipboardItem({ "text/plain": blob }),
          ]);
  } catch (error) {
    write = Promise.reject(error);
  }
  const [loaded, written] = await Promise.allSettled([code, write]);
  if (loaded.status === "rejected") return "noCode";
  if (!isLatest()) return "replaced";
  return written.status === "fulfilled" ? "copied" : "refused";
}
