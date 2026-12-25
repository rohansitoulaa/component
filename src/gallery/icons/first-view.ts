import "server-only";
import { getIcons, getWallText } from "@/icons/data";
import { getNotices, libraries } from "@/icons/licences";
import { unpackWall } from "@/icons/wall";
import type { Address } from "./address";
import { createCollection, trimView, type LibraryInfo } from "./view";

/** Enough icons for the first screen, on a tall one too. */
const enough = 96;

function once<T>(load: () => T) {
  let value: { loaded: T } | undefined;
  return () => (value ??= { loaded: load() }).loaded;
}

/** The libraries that have icons here, in the order they are shown. */
export const getLibraries = once((): LibraryInfo[] => {
  const present = new Set(
    getIcons().map(({ library, style }) => `${library} ${style}`),
  );
  return Object.entries(libraries).flatMap(([id, { name, url, styles }]) => {
    const own = Object.entries(styles)
      .filter(([style]) => present.has(`${id} ${style}`))
      .map(([style, { name }]) => ({ id: style, name }));
    if (own.length === 0) return [];
    const [{ licence }] = getNotices(id, own[0].id);
    return { id, name, url, licence, styles: own };
  });
});

const getAll = once(() => unpackWall(JSON.parse(getWallText())));
const getCollection = once(() => createCollection(getAll(), getLibraries()));

export const getTotals = once(() => ({
  icons: getAll().length,
  versions: getIcons().length,
}));

/** What the page shows before the browser has loaded the whole list. */
export function getFirstView(asked: Address) {
  const collection = getCollection();
  const address = collection.settle(asked);
  return {
    asked,
    address,
    view: trimView(collection.getView(address), enough),
    /** The icon in the tray. */
    picked: collection.findIcon(address.icon),
    commonWords: collection.commonWords,
  };
}

export type FirstView = ReturnType<typeof getFirstView>;
