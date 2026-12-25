import "server-only";
import { getIcons, getWallText } from "@/icons/data";
import { getLicenceNames, getNotices, libraries } from "@/icons/licences";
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
      .map(([style, { name }]) => ({
        id: style,
        name,
        licence: getLicenceNames(id, style),
      }));
    return own.length > 0 ? { id, name, url, styles: own } : [];
  });
});

const getAll = once(() => unpackWall(JSON.parse(getWallText())));
const getCollection = once(() => createCollection(getAll(), getLibraries()));

/** Such as "452 animated icons". */
export function getCount() {
  return `${getAll().length.toLocaleString("en-GB")} animated icons`;
}

/** Every notice that the icons of a library need, each once. */
export function getAllNotices({ id, styles }: LibraryInfo) {
  const notices = styles.flatMap((style) => getNotices(id, style.id));
  return [...new Map(notices.map((notice) => [notice.work, notice])).values()];
}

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
  };
}

export type FirstView = ReturnType<typeof getFirstView>;
