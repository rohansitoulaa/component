/**
 * The fonts of a business, on the whole page, so lists that open outside of it
 * have them too. An installed site does the same in its layout and globals.css.
 */
export function DemoFonts({
  text,
  headings = text,
}: {
  text: { style: { fontFamily: string } };
  headings?: { style: { fontFamily: string } };
}) {
  return (
    <style>{`
:root { --font-text: ${text.style.fontFamily}; --font-heading-site: ${headings.style.fontFamily}; }
@layer base {
  html[data-mode] { font-family: var(--font-text); }
  h1, h2, h3 { font-family: var(--font-heading-site); }
}
`}</style>
  );
}
