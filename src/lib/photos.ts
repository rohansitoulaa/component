/** Unsplash ids by the short names in docs/photos.md. Add one when a demo uses it. */
const ids = {
  "roofer-drill": "1635424824849-1b09bdcc55b1",
  "roof-rain": "1634853982486-c06f0e17940f",
  "roof-metal-hands": "1780445392484-5fb7d5610708",
};

/** The address of a photo for a demo, at most this many pixels wide. */
export function photo(name: keyof typeof ids, width: number) {
  return `https://images.unsplash.com/photo-${ids[name]}?w=${width}&q=75&auto=format&fit=crop`;
}
