/** Whether a path is the template's own page. */
export function isInside(base: string, path: string) {
  return path === base || path.startsWith(`${base}/`);
}

/**
 * Sends the links of a template to `navigate`, and lets none lead out of it.
 *
 * It hears a click on the way down, before the router's own link can act on it.
 * A page that wants to stop one has to listen on the window, which comes first.
 */
export function followLinks(
  base: string,
  navigate: (href: string) => void,
  signal: AbortSignal,
) {
  function follow(event: MouseEvent) {
    if (event.defaultPrevented) return;
    if (!(event.target instanceof Element)) return;
    const href = event.target.closest("a[href]")?.getAttribute("href") ?? "";
    if (href === "" || href.startsWith("#")) return;
    const { pathname } = new URL(href, document.baseURI);
    const stays = isInside(base, pathname);
    if (stays && event.type === "click") {
      const { ctrlKey, metaKey, shiftKey } = event;
      if (ctrlKey || metaKey || shiftKey) return;
      event.preventDefault();
      navigate(href);
    } else if (!stays) {
      event.preventDefault();
    }
  }
  const options = { signal, capture: true };
  document.addEventListener("click", follow, options);
  document.addEventListener("auxclick", follow, options);
}
