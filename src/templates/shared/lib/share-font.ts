/**
 * The font for the icon and the shared picture, as a file. They are made once,
 * by the build, which gets the site's own font from the same place. Without an
 * answer they use the font that comes with Next.
 */
export async function getShareFonts({
  family,
  weight,
}: {
  family: string;
  weight: 400 | 500 | 600 | 700 | 800;
}) {
  try {
    const query = `family=${family.replaceAll(" ", "+")}:wght@${weight}`;
    const signal = AbortSignal.timeout(10_000);
    const css = await fetch(`https://fonts.googleapis.com/css2?${query}`, {
      signal,
    }).then((response) => (response.ok ? response.text() : ""));
    // Only a browser gets a smaller kind of file, which can't be used here.
    const [, file] = /url\((https:[^)]+\.ttf)\)/.exec(css) ?? [];
    if (!file) return undefined;
    const response = await fetch(file, { signal });
    if (!response.ok) return undefined;
    const data = await response.arrayBuffer();
    return [{ name: family, data, weight, style: "normal" as const }];
  } catch {
    return undefined;
  }
}
