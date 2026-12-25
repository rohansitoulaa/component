"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  startTransition,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useOptimistic,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { preload } from "react-dom";
import { cn } from "@/lib/utils";
import { getShownName } from "@/icons/wall";
import { focusRing } from "../styles";
import { readAddress, toHref, toListKey, type Address } from "./address";
import { copyCode } from "./clipboard";
import { CategoryList, CategorySelect, SourceFilters } from "./filters";
import type { FirstView } from "./first-view";
import {
  loadCode,
  loadIndex,
  peekCode,
  toCodeUrl,
  useIndex,
  type Language,
} from "./load";
import { gap } from "./rows";
import { savePlace, scrollAlong, useScrollPlace } from "./scroll";
import type { Flash, Input } from "./tile";
import { Tray, type Problem } from "./tray";
import { toWaitingView, type LibraryInfo, type View } from "./view";
import { Wall, type WallHandle } from "./wall";

const flashTime = 1200;
const typingPause = 500;

const languageKey = "icon-language";
const languageListeners = new Set<() => void>();
/** For when the device keeps nothing. */
let chosenLanguage: Language | undefined;

function readLanguage(): Language {
  if (chosenLanguage) return chosenLanguage;
  try {
    return localStorage.getItem(languageKey) === "js" ? "js" : "ts";
  } catch {
    return "ts";
  }
}

function saveLanguage(language: Language) {
  chosenLanguage = language;
  try {
    localStorage.setItem(languageKey, language);
  } catch {
    // It still holds until the page is closed.
  }
  languageListeners.forEach((tell) => tell());
}

function subscribeToLanguage(tell: () => void) {
  languageListeners.add(tell);
  return () => languageListeners.delete(tell);
}

/** The field in the header, which is the search of this page. */
function getSearchField() {
  return document.querySelector<HTMLInputElement>("header input[name=q]");
}

function readCurrentAddress() {
  return readAddress(new URLSearchParams(window.location.search));
}

function getTitle({ view, address }: { view: View; address: Address }) {
  const count = view.sections[0]?.count ?? 0;
  const category = view.categories.find(({ id }) => id === address.category);
  return `${count.toLocaleString("en-GB")} ${count === 1 ? "icon" : "icons"}${
    category ? ` in ${category.name}` : ""
  } for “${address.query}”`;
}

function getFilterName(libraries: readonly LibraryInfo[], address: Address) {
  const library = libraries.find(({ id }) => id === address.library);
  const style = libraries
    .flatMap(({ styles }) => styles)
    .find(({ id }) => id === address.style);
  return [library?.name, style && `${style.name} style`]
    .filter(Boolean)
    .join(", ");
}

const chipClass = cn(
  "inline-flex min-h-9 cursor-pointer items-center rounded-lg border border-border bg-card px-3 text-sm text-foreground transition-[background-color,scale] duration-120 ease-base hover:bg-muted motion-safe:active:scale-97 motion-reduce:transition-none pointer-coarse:min-h-11",
  focusRing,
);

function Notice({ text, children }: { text: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 py-2">
      <p className="wrap-anywhere text-muted-foreground">{text}</p>
      {children}
    </div>
  );
}

/** What stands in for the wall when nothing matches. */
function NothingFound({
  view,
  address,
  libraries,
  onChange,
}: {
  view: View;
  address: Address;
  libraries: readonly LibraryInfo[];
  onChange: (changes: Partial<Address>) => void;
}) {
  const { query } = address;
  if (view.empty === "category") {
    const name = view.categories.find(
      ({ id }) => id === address.category,
    )?.name;
    return (
      <Notice text={`Nothing in ${name} matches “${query}”.`}>
        <button
          type="button"
          onClick={() => onChange({ category: "" })}
          className={chipClass}
        >
          Search all categories
        </button>
      </Notice>
    );
  }
  if (view.empty === "filters") {
    return (
      <Notice
        text={`Nothing matches “${query}” in ${getFilterName(libraries, address)}.`}
      >
        <button
          type="button"
          onClick={() => onChange({ library: "", style: "" })}
          className={chipClass}
        >
          Clear filters
        </button>
      </Notice>
    );
  }
  return (
    <Notice text={`Nothing matches “${query}”.`}>
      <ul className="flex flex-wrap gap-2">
        {view.suggestions?.map((word) => (
          <li key={word}>
            <button
              type="button"
              onClick={() =>
                onChange({ query: word, category: "", library: "", style: "" })
              }
              className={chipClass}
            >
              {word}
            </button>
          </li>
        ))}
      </ul>
      <Link
        href={`/?q=${encodeURIComponent(query)}`}
        className={cn(
          "rounded-sm wrap-anywhere underline decoration-input underline-offset-3 pointer-coarse:py-3",
          focusRing,
        )}
      >
        Search components for “{query}”
      </Link>
    </Notice>
  );
}

/** The icons with their filters and the tray. */
export function IconCollection({
  dataUrl,
  libraries,
  first,
}: {
  dataUrl: string;
  libraries: LibraryInfo[];
  /** Drawn on the server, until the whole list has loaded. */
  first: FirstView;
}) {
  const params = useSearchParams();
  // A choice shows at once. The address follows a moment later.
  const [asked, setAsked] = useOptimistic(readAddress(params));
  const index = useIndex(dataUrl, libraries);
  const all = index.data;
  if (!all) {
    preload(`${dataUrl}/index.json`, { as: "fetch", crossOrigin: "anonymous" });
  }

  // A link may ask for what doesn't exist. The server has sorted that out.
  const address = all
    ? all.settle(asked)
    : toListKey(asked) === toListKey(first.asked)
      ? { ...first.address, icon: asked.icon }
      : asked;
  const listKey = toListKey(address);
  const view = useMemo((): View | undefined => {
    if (all) return all.getView(address);
    if (listKey === toListKey(first.address)) return first.view;
    const isSameSearch =
      address.query === first.address.query &&
      address.library === first.address.library &&
      address.style === first.address.style;
    return isSameSearch
      ? toWaitingView(first.view, address.category)
      : undefined;
    // The key stands for the parts of the address that count here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, first, listKey]);

  /* The tray */

  const language = useSyncExternalStore(
    subscribeToLanguage,
    readLanguage,
    () => "ts" as const,
  );
  const findIcon = useCallback(
    (id: string) =>
      all
        ? all.findIcon(id)
        : [
            ...(first.picked ? [first.picked] : []),
            ...first.view.sections.flatMap(({ icons }) => icons),
          ].find(({ versions }) => versions.some((one) => one.id === id)),
    [all, first],
  );
  const found = findIcon(asked.icon);
  const listed = view?.sections
    .flatMap(({ icons }) => icons)
    .find(({ name }) => name === found?.name);
  // Only the versions that pass the filters, unless the picked one doesn't.
  const picked = [listed, found].find((icon) =>
    icon?.versions.some(({ id }) => id === asked.icon),
  );
  const pickedVersion = picked?.versions.find(({ id }) => id === asked.icon);
  const current = useMemo(
    () => picked && pickedVersion && { icon: picked, version: pickedVersion },
    [picked, pickedVersion],
  );
  /** What the tray holds while it leaves. */
  const [last, setLast] = useState(current);
  if (current && current.version.id !== last?.version.id) setLast(current);
  const shown = current ?? last;

  const [stroke, setStroke] = useState<number>();
  const [isCodeOpen, setIsCodeOpen] = useState(false);
  /** How the tray last changed. Keys and links have no transition. */
  const [input, setInput] = useState<Input>("keyboard");
  const [flashes, setFlashes] = useState<Record<string, Flash>>({});
  const [problem, setProblem] = useState<Problem>();
  const [announced, setAnnounced] = useState("");

  const column = useRef<HTMLDivElement>(null);
  const wall = useRef<WallHandle>(null);
  const tray = useRef<HTMLDivElement>(null);
  const refocusRef = useRef(false);
  const uncovers = useRef(false);
  /** Another icon was picked, so its tile matters more than open code. */
  const mayCloseCode = useRef(false);
  /** Counts what may cover a tile, as the same icon can be picked again. */
  const [changes, setChanges] = useState(0);
  const latestCopy = useRef(0);
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(flashTimer.current), []);

  useScrollPlace(column, listKey, params);

  const go = useCallback(
    (changes: Partial<Address>, isStep: boolean) => {
      const next = { ...readCurrentAddress(), ...changes };
      const href = toHref(window.location.search, changes);
      if (isStep) savePlace();
      startTransition(() => {
        setAsked(next);
        if (isStep) window.history.pushState(null, "", href);
        else window.history.replaceState(null, "", href);
      });
    },
    [setAsked],
  );

  /** Another search or filter. Choices that lead nowhere are dropped. */
  function changeList(changes: Partial<Address>, isStep = true) {
    const next = { ...address, ...changes };
    const { query, category, library, style } = all ? all.settle(next) : next;
    go({ query, category, library, style }, isStep);
  }

  function changeFromNotice(changes: Partial<Address>) {
    refocusRef.current = true;
    changeList(changes, changes.query === undefined);
  }

  const copy = useCallback(
    async (
      icon: { name: string; shown: string; id: string },
      as: { language: Language; stroke?: number },
      by: Input,
    ) => {
      const attempt = ++latestCopy.current;
      const isLatest = () => attempt === latestCopy.current;
      clearTimeout(flashTimer.current);
      setFlashes({});
      setProblem(undefined);
      setAnnounced("");

      const url = toCodeUrl(dataUrl, { id: icon.id, ...as });
      const result = await copyCode(
        peekCode(url),
        () => loadCode(url),
        isLatest,
      );
      if (result === "replaced") return;

      const hasCopied = result === "copied";
      setFlashes((flashes) => ({
        ...flashes,
        [icon.name]: hasCopied ? "copied" : "failed",
      }));
      clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setFlashes({}), flashTime);
      setAnnounced(
        hasCopied
          ? `${icon.shown} copied as ${as.language === "ts" ? "TypeScript" : "JavaScript"}`
          : `${icon.shown} was not copied`,
      );
      if (hasCopied || !isLatest()) return;
      uncovers.current = true;
      mayCloseCode.current = false;
      setInput(by);
      setProblem({ kind: result, input: by });
      if (result === "refused") setIsCodeOpen(true);
    },
    [dataUrl],
  );

  const prepare = useCallback(
    (id: string) => {
      const url = toCodeUrl(dataUrl, { id, language: readLanguage() });
      loadCode(url).catch(() => undefined);
    },
    [dataUrl],
  );

  const pick = useCallback(
    (id: string, by: Input) => {
      const icon = findIcon(id);
      const version = icon?.versions.find((one) => one.id === id);
      if (!icon || !version) return;
      uncovers.current = true;
      setChanges((count) => count + 1);
      setInput(by);
      setStroke(undefined);
      setProblem(undefined);
      go({ icon: id }, false);
      if (by === "touch") {
        // The last copy was of another icon.
        latestCopy.current++;
        setFlashes({});
        prepare(id);
        return;
      }
      void copy(
        { name: icon.name, shown: getShownName(version), id },
        { language: readLanguage() },
        by,
      );
    },
    [findIcon, go, copy, prepare],
  );
  const actions = useMemo(
    () => ({
      prepare,
      pick: (id: string, by: Input) => {
        mayCloseCode.current = true;
        pick(id, by);
      },
    }),
    [prepare, pick],
  );

  function close(by: Input) {
    if (!shown) return;
    latestCopy.current++;
    setInput(by);
    setProblem(undefined);
    setStroke(undefined);
    go({ icon: "" }, false);
    if (wall.current) {
      wall.current.focus(shown.icon, { scroll: by === "keyboard" });
    } else if (by === "keyboard") {
      getSearchField()?.focus();
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && current) {
      event.preventDefault();
      close("keyboard");
    }
    const isTile = (event.target as HTMLElement).dataset.index !== undefined;
    if (event.key === "/" && isTile) {
      event.preventDefault();
      getSearchField()?.focus();
    }
  }

  // Back can close the tray while the focus is in it.
  const isOpen = !!current;
  useLayoutEffect(() => {
    if (isOpen || !tray.current?.contains(document.activeElement)) return;
    refocusRef.current = true;
  }, [isOpen]);

  // From the field to the first result.
  useEffect(() => {
    function onFieldKey(event: globalThis.KeyboardEvent) {
      if (event.key !== "ArrowDown" || event.target !== getSearchField())
        return;
      if (!wall.current) return;
      event.preventDefault();
      wall.current.focus();
    }
    document.addEventListener("keydown", onFieldKey);
    return () => document.removeEventListener("keydown", onFieldKey);
  }, []);

  /* The tray never hides the icon that was just picked. */

  const hasTray = !!shown;
  useEffect(() => {
    const element = tray.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      const style = column.current?.style;
      style?.setProperty("--tray", `${element.offsetHeight}px`);
      if (element.offsetHeight > 0) {
        style?.setProperty("--spare", `${element.offsetHeight}px`);
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [hasTray]);

  const stopScroll = useRef<() => void>(undefined);
  useLayoutEffect(() => {
    if (!uncovers.current || !current) return;
    if (!tray.current || !column.current) return;
    const isCrowded = "crowded" in tray.current.dataset;
    if (mayCloseCode.current && isCodeOpen && isCrowded) {
      // Comes back here with the lower tray.
      setIsCodeOpen(false);
      return;
    }
    mayCloseCode.current = false;
    uncovers.current = false;
    // The code may still be opening. This is where the tray ends up.
    const code = tray.current.querySelector<HTMLElement>("[data-code]");
    const growing = code
      ? (isCodeOpen ? code.offsetHeight : 0) -
        (code.parentElement?.offsetHeight ?? 0)
      : 0;
    const columnTop = column.current.getBoundingClientRect().top;
    const now = columnTop + tray.current.offsetTop;
    // Near the top of the page a tall tray hangs lower until the scroll,
    // because it can't leave the column.
    const stuck =
      window.innerHeight -
      parseFloat(getComputedStyle(tray.current).bottom) -
      tray.current.offsetHeight;
    const edge = Math.min(now, stuck) - growing;
    /** The least scroll that keeps all of the tray on the screen. Below zero,
        there is room to scroll up. */
    const least = columnTop - (stuck - growing);

    let distance = Math.max(0, least);
    const tile = column.current.querySelector(
      "[data-index][aria-pressed=true]",
    );
    const place = tile?.getBoundingClientRect();
    if (tile && place && place.bottom >= 0 && place.top <= window.innerHeight) {
      /** Until the tile would go under what sticks to the top. */
      const free =
        place.top - parseFloat(getComputedStyle(tile).scrollMarginTop) + gap;
      const hidden = place.bottom > edge ? place.bottom - edge + gap : 0;
      distance = Math.max(least, Math.min(hidden, free));
    }
    if (distance === 0) return;
    stopScroll.current?.();
    stopScroll.current = scrollAlong(distance, input === "keyboard");
  }, [current, changes, isCodeOpen, problem, input]);

  /* What screen readers hear */

  const total = view?.sections.reduce((sum, { count }) => sum + count, 0);
  const lastAnnounced = useRef(listKey);
  useEffect(() => {
    if (lastAnnounced.current === listKey || total === undefined) return;
    const timer = setTimeout(() => {
      lastAnnounced.current = listKey;
      setAnnounced(`${total} ${total === 1 ? "icon" : "icons"} found`);
    }, typingPause);
    return () => clearTimeout(timer);
  }, [listKey, total]);

  if (index.status === "failed") {
    return (
      <Notice text="The icons didn’t load.">
        <button
          type="button"
          onClick={() => {
            refocusRef.current = true;
            void loadIndex(dataUrl, libraries);
          }}
          className={chipClass}
        >
          Try again
        </button>
      </Notice>
    );
  }

  const categories = view?.categories ?? first.view.categories;

  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_13rem] xl:grid-rows-[auto_1fr] xl:gap-x-8">
      <SourceFilters
        libraries={libraries}
        address={address}
        onChange={changeList}
        className="pb-2 xl:col-start-2 xl:flex-col xl:pt-2"
      />
      <div className="sticky top-16 z-6 -mx-1 bg-background px-1 py-1.5 xl:hidden [@media(max-height:32rem)]:static">
        <CategorySelect
          categories={categories}
          address={address}
          onChange={changeList}
        />
      </div>
      <div
        ref={column}
        onKeyDown={onKeyDown}
        className="@container relative flex min-h-svh scroll-mt-30 flex-col [--covered:7.5rem] max-xl:mt-4 xl:col-start-1 xl:row-span-2 xl:row-start-1 xl:scroll-mt-16 xl:[--covered:7rem] max-xl:[@media(max-height:32rem)]:scroll-mt-16 max-xl:[@media(max-height:32rem)]:[--covered:4rem]"
      >
        {view &&
          (view.empty ? (
            <NothingFound
              view={view}
              address={address}
              libraries={libraries}
              onChange={changeFromNotice}
            />
          ) : (
            <Wall
              ref={wall}
              dataUrl={dataUrl}
              sections={view.sections}
              listKey={listKey}
              title={getTitle({ view, address })}
              picked={current?.icon}
              flashes={flashes}
              actions={actions}
              refocusRef={refocusRef}
            />
          ))}
        {/* A closed tray leaves its space, or the page would jump at its end. */}
        <div
          aria-hidden
          className={cn(
            "shrink-0",
            isOpen ? "h-8" : "h-[calc(2rem+var(--spare,0px))]",
          )}
        />
        {shown && (
          <Tray
            ref={tray}
            dataUrl={dataUrl}
            libraries={libraries}
            icon={shown.icon}
            version={shown.version}
            isOpen={isOpen}
            isInstant={input === "keyboard"}
            plays={input !== "keyboard"}
            language={language}
            stroke={stroke}
            isCodeOpen={isCodeOpen}
            isCopied={flashes[shown.icon.name] === "copied"}
            problem={problem}
            onPrepare={prepare}
            onPick={pick}
            onLanguage={(next) => {
              saveLanguage(next);
              setProblem(undefined);
            }}
            onStroke={(next) => {
              setStroke(next);
              setProblem(undefined);
            }}
            onCopy={(by) =>
              copy(
                {
                  name: shown.icon.name,
                  shown: getShownName(shown.version),
                  id: shown.version.id,
                },
                { language, stroke },
                by,
              )
            }
            onCode={(by) => {
              uncovers.current = true;
              setInput(by);
              setProblem(undefined);
              setIsCodeOpen(!isCodeOpen);
            }}
            onClose={close}
            onGrow={() => {
              uncovers.current = true;
              setChanges((count) => count + 1);
            }}
          />
        )}
      </div>
      <div className="xl:col-start-2 xl:row-start-2">
        <CategoryList
          categories={categories}
          address={address}
          onChange={changeList}
        />
      </div>
      <p role="status" className="sr-only">
        {announced}
      </p>
    </div>
  );
}
