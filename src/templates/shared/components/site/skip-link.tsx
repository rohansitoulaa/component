/** The first stop of the Tab key. It leads to the element with the id "content". */
export function SkipLink() {
  return (
    <a
      href="#content"
      className="sr-only rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground outline-offset-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-3 focus-visible:outline-2 focus-visible:outline-ring"
    >
      Skip to the content
    </a>
  );
}
