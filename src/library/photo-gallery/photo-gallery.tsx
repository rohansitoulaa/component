"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "@/lib/utils";
import { getButtonClass } from "@/library/button/button";

export type PhotoGalleryPhoto = {
  /** The `<img>` in the wall. Its `alt` says what the photo shows. */
  image: ReactNode;
  /** Its real size, or any two numbers of the same shape. */
  width: number;
  height: number;
  /** A sharper `<img>` for the large view. Until it is there, `image` is shown. */
  large?: ReactNode;
  /** The photo's own address. It opens there without scripts and in a new tab. */
  href?: string;
  /** Under the large photo. */
  caption?: ReactNode;
};

export interface PhotoGalleryProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2 | 3;
  /** One or two sentences under the heading. */
  description?: ReactNode;
  photos: readonly PhotoGalleryPhoto[];
  /** How high the rows are, about. */
  size?: "small" | "medium" | "large";
  previousLabel?: string;
  nextLabel?: string;
  closeLabel?: string;
  /** Which photo is open. */
  getPhotoText?: (index: number, count: number) => string;
}

/** How wide a row is for its height: on a phone, a tablet and a computer. */
const targets = {
  small: [2.9, 3.8, 6],
  medium: [2.5, 2.8, 4.4],
  large: [1.4, 2, 3.2],
};
/** The space between photos on the same three, in pixels. */
const gaps = [8, 12, 16];

/** In the wall a very tall or very wide one is cut, or it would be a sliver. */
const getWallShape = ({ width, height }: PhotoGalleryPhoto) =>
  Math.min(Math.max(width / height || 1, 0.5), 2.4);

/** Cuts the photos into rows of about the same height, each one full. Gives the
    share of its row for each photo, and how many are in it. */
function getRows(shapes: readonly number[], target: number) {
  const best = [{ cost: 0, from: 0 }];
  for (let end = 1; end <= shapes.length; end++) {
    let sum = 0;
    best[end] = { cost: Infinity, from: 0 };
    for (let from = end - 1; from >= 0; from--) {
      sum += shapes[from];
      const cost = best[from].cost + (target / sum - 1) ** 2;
      if (cost < best[end].cost) best[end] = { cost, from };
      if (sum > target * 3) break;
    }
  }
  const places: { share: number; count: number }[] = [];
  for (let end = shapes.length; end > 0; end = best[end].from) {
    const row = shapes.slice(best[end].from, end);
    const sum = row.reduce((all, shape) => all + shape, 0);
    places.unshift(
      ...row.map((shape) => ({ share: shape / sum, count: row.length })),
    );
  }
  return places;
}

export function PhotoGallery({
  title,
  headingLevel = 2,
  description,
  photos,
  size = "medium",
  previousLabel = "Previous photo",
  nextLabel = "Next photo",
  closeLabel = "Close",
  getPhotoText = (index, count) => `${index} of ${count}`,
  className,
  ref,
  ...props
}: PhotoGalleryProps) {
  const Heading = `h${headingLevel}` as const;
  const id = useId();
  const wall = useRef<HTMLUListElement>(null);
  /** The photo that was pressed, and if a key did it. */
  const [opened, setOpened] = useState<{ index: number; byKey: boolean }>();
  const section = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => section.current as HTMLElement, []);
  const back = useBack(section, photos.length, (index) =>
    setOpened({ index, byKey: true }),
  );

  const shapes = photos.map(getWallShape);
  const rows = targets[size].map((target) => getRows(shapes, target));
  const all = shapes.reduce((sum, shape) => sum + shape, 0);
  const getThumb = (index: number) =>
    wall.current?.children[index]?.firstElementChild as HTMLElement | null;

  function open(event: MouseEvent, index: number) {
    // A new tab or a download is the browser's.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    // A key makes a click without a count.
    setOpened({ index, byKey: event.detail === 0 });
    back.enter(index);
  }

  return (
    <section
      {...props}
      ref={section}
      data-photo-gallery=""
      className={cn(
        "bg-background px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-7xl">
        <Heading
          id={`${id}-title`}
          className="max-w-4xl text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl"
        >
          {title}
        </Heading>
        {description && (
          <p className="mt-3 max-w-[60ch] text-lg text-pretty wrap-anywhere text-muted-foreground md:mt-4 xl:text-xl">
            {description}
          </p>
        )}
        <ul
          ref={wall}
          // One or two would be higher than the screen.
          style={all < 3 ? { maxWidth: `${all * 32}rem` } : undefined}
          className="mt-8 flex flex-wrap gap-2 md:mt-10 md:gap-3 lg:gap-4 xl:mt-12"
        >
          {photos.map(({ image, href }, index) => {
            const [phone, tablet, desktop] = rows.map((row, place) => {
              const { share, count } = row[index];
              // A pixel less, and it grows back. Rounding can't break the row.
              return `calc((100% - ${(count - 1) * gaps[place]}px) * ${share.toFixed(5)} - 1px)`;
            });
            const thumb = {
              "aria-haspopup": "dialog" as const,
              onClick: (event: MouseEvent) => open(event, index),
              className:
                "absolute inset-0 block cursor-zoom-in touch-manipulation overflow-hidden rounded-lg bg-muted [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover",
            };
            return (
              <li
                key={index}
                style={
                  {
                    "--phone": phone,
                    "--tablet": tablet,
                    "--desktop": desktop,
                    flexGrow: shapes[index],
                    aspectRatio: shapes[index],
                  } as CSSProperties
                }
                className="relative min-w-0 basis-(--phone) md:basis-(--tablet) lg:basis-(--desktop)"
              >
                {href ? (
                  <a href={href} {...thumb}>
                    {image}
                  </a>
                ) : (
                  <button type="button" {...thumb}>
                    {image}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      {opened && (
        <LargeView
          photos={photos}
          first={opened.index}
          byKey={opened.byKey}
          labelledBy={`${id}-title`}
          labels={{ previousLabel, nextLabel, closeLabel }}
          getPhotoText={getPhotoText}
          getThumb={getThumb}
          watchBack={back.watch}
          onMove={back.move}
          onClosing={back.leave}
          onClosed={() => setOpened(undefined)}
        />
      )}
    </section>
  );
}

type Step = { gallery: string; index: number };

const getStep = (): Step | undefined => history.state?.photoGallery;

/** Gives the open photo a step of its own in the browser's history. Back closes
    it and stays on the page. Whoever comes back to that step, from the page a
    caption leads to or with Forward, finds the photo open again. */
function useBack(
  section: RefObject<HTMLElement | null>,
  count: number,
  onReturn: (index: number) => void,
) {
  const isOpen = useRef(false);
  /** On its way back to before the photo. That takes the browser a moment. */
  const isLeaving = useRef(false);
  const onBack = useRef<() => void>(undefined);
  const gallery = useRef("");
  const gone = useRef<ReturnType<typeof setTimeout>>(undefined);
  const shown = useRef(0);

  /** Which one on the page it is. An id would be another one after a visit to
      the next page. */
  function getName() {
    const all = [...document.querySelectorAll("[data-photo-gallery]")];
    return `${all.findIndex((each) => each === section.current)}/${count}`;
  }

  const isHere = () => getStep()?.gallery === gallery.current;

  function save(isNew: boolean) {
    const step: Step = { gallery: gallery.current, index: shown.current };
    const state = { ...history.state, photoGallery: step };
    try {
      if (isNew) history.pushState(state, "");
      else history.replaceState(state, "");
    } catch {
      // Safari takes only so many in half a minute.
    }
  }

  const follow = useEffectEvent(() => {
    if (isLeaving.current) {
      isLeaving.current = false;
      // Opened again in that moment.
      if (isOpen.current) save(true);
      return;
    }
    gallery.current = getName();
    const index = isHere() ? getStep()?.index : undefined;
    if (index === undefined) {
      if (isOpen.current) onBack.current?.();
      isOpen.current = false;
    } else if (!isOpen.current && index < count) {
      isOpen.current = true;
      shown.current = index;
      onReturn(index);
    }
  });

  useEffect(() => {
    // It was only away for a moment, as in React's strict mode.
    clearTimeout(gone.current);
    follow();
    const onPopState = () => follow();
    addEventListener("popstate", onPopState);
    return () => {
      removeEventListener("popstate", onPopState);
      // Taken off its page while it was open. When the page itself went, the
      // next one has its own step by then.
      gone.current = setTimeout(() => {
        if (isOpen.current && isHere()) history.back();
        isOpen.current = false;
      });
    };
  }, []);

  return {
    enter(index: number) {
      isOpen.current = true;
      shown.current = index;
      gallery.current = getName();
      if (!isLeaving.current) save(!isHere());
    },
    /** Another photo is in view now. */
    move(index: number) {
      if (!isOpen.current || shown.current === index) return;
      shown.current = index;
      if (!isLeaving.current && isHere()) save(false);
    },
    leave() {
      if (!isOpen.current) return;
      isOpen.current = false;
      if (isLeaving.current || !isHere()) return;
      isLeaving.current = true;
      history.back();
    },
    watch(close: () => void) {
      onBack.current = close;
      return () => {
        onBack.current = undefined;
      };
    },
  };
}

function LargeView({
  photos,
  first,
  byKey,
  labelledBy,
  labels,
  getPhotoText,
  getThumb,
  watchBack,
  onMove,
  onClosing,
  onClosed,
}: {
  photos: readonly PhotoGalleryPhoto[];
  first: number;
  byKey: boolean;
  labelledBy: string;
  labels: { previousLabel: string; nextLabel: string; closeLabel: string };
  getPhotoText: (index: number, count: number) => string;
  getThumb: (index: number) => HTMLElement | null;
  watchBack: (close: () => void) => () => void;
  onMove: (index: number) => void;
  onClosing: () => void;
  onClosed: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const ground = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(first);
  /** Where a button is taking it. A quick second press goes on from there. */
  const goal = useRef<number>(undefined);
  const pause = useRef<ReturnType<typeof setTimeout>>(undefined);
  const flight = useRef<{ stop: () => void }>(undefined);
  const isClosing = useRef(false);
  const last = photos.length - 1;

  const getBox = (place: number) =>
    track.current?.children[place]?.querySelector<HTMLElement>("[data-photo]");

  const start = useEffectEvent(() => {
    const element = dialog.current;
    if (!element) return;
    isClosing.current = false;
    element.showModal();
    element.focus({ preventScroll: true });
    scrollToPhoto(first, "instant");
    if (!byKey) {
      flight.current = fly({
        view: element,
        box: getBox(first),
        thumb: getThumb(first),
        way: "in",
      });
    }
  });
  // It opens once and goes with its parent.
  useLayoutEffect(() => {
    start();
    const unlock = lockPage();
    colorPage(ground.current);
    return () => {
      unlock();
      colorPage(null);
      flight.current?.stop();
      clearTimeout(pause.current);
    };
  }, []);

  const closeFromBack = useEffectEvent(() => close(false));
  useEffect(() => watchBack(() => closeFromBack()), [watchBack]);

  const tellMove = useEffectEvent(() => onMove(index));
  useEffect(() => tellMove(), [index]);

  function close(instantly: boolean) {
    const element = dialog.current;
    if (!element || isClosing.current) return;
    isClosing.current = true;
    onClosing();
    colorPage(null);
    if (instantly) return finish();
    flight.current = fly({
      view: element,
      box: getBox(index),
      thumb: getThumb(index),
      way: "out",
      last: flight.current,
      onEnd: finish,
    });
  }

  function finish() {
    flight.current?.stop();
    dialog.current?.close();
    getThumb(first)?.focus({ preventScroll: true });
    onClosed();
  }

  function scrollToPhoto(next: number, behavior: ScrollBehavior) {
    const strip = track.current;
    const slide = strip?.children[next] as HTMLElement | undefined;
    // Counts down from 0 in right-to-left pages, and so does the scroll.
    if (slide) strip?.scrollTo({ left: slide.offsetLeft, behavior });
  }

  function go(next: number, instantly = false) {
    if (next < 0 || next > last || next === index) return;
    setIndex(next);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    goal.current = instantly || calm ? undefined : next;
    scrollToPhoto(next, instantly || calm ? "instant" : "smooth");
    if (calm && !instantly) track.current?.animate({ opacity: [0, 1] }, 150);
  }

  /** The photo in view, when a finger took it there. */
  function readScroll() {
    const strip = track.current;
    if (!strip || goal.current !== undefined || isClosing.current) return;
    const at = Math.abs(strip.scrollLeft) / Math.max(strip.clientWidth, 1);
    setIndex(Math.min(Math.round(at), last));
  }

  function letGo() {
    goal.current = undefined;
  }

  const button =
    "size-11 shrink-0 touch-manipulation px-0 aria-disabled:cursor-default aria-disabled:opacity-40";

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        // Escape, or Back on Android.
        close(true);
      }}
      onClose={() => {
        // The browser closed it by itself.
        if (!isClosing.current) close(true);
      }}
      onKeyDown={(event) => {
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        const isBackwards =
          getComputedStyle(event.currentTarget).direction === "rtl";
        const next = {
          ArrowRight: index + (isBackwards ? -1 : 1),
          ArrowLeft: index + (isBackwards ? 1 : -1),
          Home: 0,
          End: last,
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        go(next, true);
      }}
      // The class is for projects that set the mode with one.
      className="dark fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-clip bg-transparent p-0 text-foreground outline-none [color-scheme:dark] backdrop:bg-transparent"
    >
      <div
        ref={ground}
        data-fade
        aria-hidden
        className="absolute inset-0 bg-background"
      />
      <ul
        ref={track}
        tabIndex={-1}
        onScroll={() => {
          readScroll();
          clearTimeout(pause.current);
          pause.current = setTimeout(() => {
            letGo();
            readScroll();
          }, 150);
        }}
        onPointerDown={letGo}
        onWheel={letGo}
        onClick={(event) => {
          const isOnIt = (event.target as Element).closest("[data-keep]");
          if (!isOnIt) close(false);
        }}
        className="absolute inset-0 flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overflow-y-hidden overscroll-contain outline-none"
      >
        {photos.map(({ image, large, width, height, caption }, place) => {
          const shape = width / height || 1;
          const distance = Math.abs(place - index);
          return (
            <li
              key={place}
              inert={place !== index}
              className="flex size-full shrink-0 snap-center snap-always flex-col pt-[calc(4rem+env(safe-area-inset-top,0px))] pb-[max(1rem,env(safe-area-inset-bottom,0px))] md:px-8 md:pb-8"
            >
              <div className="[container-type:size] grid min-h-0 grow place-items-center">
                <div
                  data-photo
                  data-keep
                  style={{
                    aspectRatio: shape,
                    width: `min(100cqw, 100cqh * ${shape})`,
                  }}
                  className="relative overflow-hidden bg-muted md:rounded-lg [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover"
                >
                  {distance <= 2 && (
                    <div
                      aria-hidden={large ? true : undefined}
                      className="absolute inset-0"
                    >
                      {image}
                    </div>
                  )}
                  {distance <= 1 && large}
                </div>
              </div>
              {caption && (
                <p
                  data-fade
                  data-keep
                  className="mx-auto mt-4 max-h-[30%] max-w-[60ch] shrink-0 overflow-y-auto px-4 text-center text-base text-pretty wrap-anywhere"
                >
                  {caption}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <div
        data-fade
        className="pointer-events-none absolute inset-x-0 top-0 flex items-center gap-2 px-2 pt-[calc(0.5rem+env(safe-area-inset-top,0px))] md:px-6 [&>button]:pointer-events-auto"
      >
        <p
          aria-live="polite"
          className="grow px-2 text-base font-medium tabular-nums"
        >
          {photos.length > 1 && getPhotoText(index + 1, photos.length)}
        </p>
        {photos.length > 1 && (
          <>
            <button
              type="button"
              aria-label={labels.previousLabel}
              aria-disabled={index === 0 || undefined}
              onClick={() => go(index - 1)}
              className={getButtonClass({
                variant: "ghost",
                className: button,
              })}
            >
              <Icon path="M12 4.5 6.5 10l5.5 5.5" />
            </button>
            <button
              type="button"
              aria-label={labels.nextLabel}
              aria-disabled={index === last || undefined}
              onClick={() => go(index + 1)}
              className={getButtonClass({
                variant: "ghost",
                className: button,
              })}
            >
              <Icon path="m8 4.5 5.5 5.5L8 15.5" />
            </button>
          </>
        )}
        <button
          type="button"
          aria-label={labels.closeLabel}
          onClick={(event) => close(event.detail === 0)}
          className={getButtonClass({ variant: "ghost", className: button })}
        >
          <Icon path="m5 5 10 10M15 5 5 15" />
        </button>
      </div>
    </dialog>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-6 rtl:-scale-x-100"
    >
      <path d={path} />
    </svg>
  );
}

/** Takes the photo from its place in the wall to its large one, or home again.
    Turned round halfway, it goes on from where it is. */
function fly({
  view,
  box,
  thumb,
  way,
  last,
  onEnd,
}: {
  view: HTMLElement;
  box: HTMLElement | null | undefined;
  thumb: HTMLElement | null;
  way: "in" | "out";
  /** The flight that this one takes over from. */
  last?: { stop: () => void };
  onEnd?: () => void;
}) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isIn = way === "in";
  const options: KeyframeAnimationOptions = {
    duration: calm ? 150 : isIn ? 300 : 220,
    easing:
      getComputedStyle(view).getPropertyValue("--ease").trim() || "ease-out",
    fill: "both",
  };
  // Where everything is now, before the last flight lets go of it.
  const parts = [...view.querySelectorAll("[data-fade]")].map((part) => ({
    part,
    opacity: getComputedStyle(part).opacity,
  }));
  const { transform, clipPath, opacity } = box
    ? getComputedStyle(box)
    : ({} as Partial<CSSStyleDeclaration>);
  last?.stop();

  const runs = parts.map(({ part, opacity }) =>
    part.animate({ opacity: isIn ? [0, 1] : [Number(opacity), 0] }, options),
  );

  const from = thumb?.getBoundingClientRect();
  const isInView =
    from &&
    from.width > 0 &&
    from.bottom > 0 &&
    from.right > 0 &&
    from.top < innerHeight &&
    from.left < innerWidth;
  if (box && (calm || !isInView)) {
    runs.push(
      box.animate({ opacity: isIn ? [0, 1] : [Number(opacity), 0] }, options),
    );
  } else if (box && thumb && from) {
    const to = box.getBoundingClientRect();
    const radius = parseFloat(getComputedStyle(thumb).borderTopLeftRadius) || 0;
    const ownRadius =
      parseFloat(getComputedStyle(box).borderTopLeftRadius) || 0;
    const scale = Math.max(from.width / to.width, from.height / to.height);
    const x = from.left + from.width / 2 - (to.left + to.width / 2);
    const y = from.top + from.height / 2 - (to.top + to.height / 2);
    // What the wall cuts off comes back on the way.
    const cutX = Math.max((to.width - from.width / scale) / 2, 0);
    const cutY = Math.max((to.height - from.height / scale) / 2, 0);
    const small = {
      transform: `translate(${x}px, ${y}px) scale(${scale})`,
      clipPath: `inset(${cutY}px ${cutX}px round ${radius / scale}px)`,
    };
    const large = {
      transform: "translate(0px, 0px) scale(1)",
      clipPath: `inset(0px 0px round ${ownRadius}px)`,
    };
    const now = {
      transform: transform === "none" ? large.transform : transform,
      clipPath: clipPath === "none" ? large.clipPath : clipPath,
    };
    runs.push(box.animate(isIn ? [small, large] : [now, small], options));
    thumb.style.visibility = "hidden";
  }

  let isOver = false;
  function stop() {
    if (isOver) return;
    isOver = true;
    for (const run of runs) run.cancel();
    if (thumb) thumb.style.visibility = "";
  }
  Promise.all(runs.map(({ finished }) => finished)).then(
    () => {
      if (isOver) return;
      if (onEnd) onEnd();
      else stop();
    },
    // It was stopped.
    () => {},
  );
  return { stop };
}

/** The room of the scrollbar beside the open photo is the page's own. */
function colorPage(ground: HTMLElement | null) {
  document.documentElement.style.backgroundColor = ground
    ? getComputedStyle(ground).backgroundColor
    : "";
}

/** Keeps the page still. The count is on the page, so that popups of different
    kinds can be open at once. */
function lockPage() {
  const page = document.documentElement;
  const count = Number(page.dataset.popups ?? 0);
  if (count === 0) {
    // Leaves room for the scrollbar, so nothing moves sideways.
    const hasBar = innerWidth > page.clientWidth;
    if (hasBar && getComputedStyle(page).scrollbarGutter === "auto") {
      page.style.scrollbarGutter = "stable";
    }
    page.style.overflow = "hidden";
  }
  page.dataset.popups = String(count + 1);

  return () => {
    const left = Number(page.dataset.popups) - 1;
    if (left > 0) {
      page.dataset.popups = String(left);
      return;
    }
    delete page.dataset.popups;
    page.style.overflow = "";
    page.style.scrollbarGutter = "";
  };
}
