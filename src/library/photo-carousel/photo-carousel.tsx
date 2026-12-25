"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { getButtonClass } from "@/library/button/button";

export type PhotoCarouselItem = {
  /** An `<img>`, cropped to fit. */
  image: ReactNode;
  /** What or where it is, in a few words. */
  name?: ReactNode;
  /** What happened there, in a sentence or two. */
  text?: ReactNode;
};

export interface PhotoCarouselProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2 | 3;
  /** One or two sentences under the heading. */
  description?: ReactNode;
  items: readonly PhotoCarouselItem[];
  /** All photos have one shape, so the words under them start on one line. */
  shape?: "4:3" | "4:5";
  previousLabel?: string;
  nextLabel?: string;
}

const shapes = {
  "4:3": { photo: "aspect-4/3", width: "w-[86%] md:w-[62%] lg:w-[58%]" },
  "4:5": { photo: "aspect-4/5", width: "w-[78%] md:w-[42%] lg:w-[30%]" },
};

/** The same space as beside the heading. The photos run on to the screen's edge. */
const edges =
  "px-4 md:px-8 xl:px-[max(5rem,calc((100%-80rem)/2))] scroll-px-4 md:scroll-px-8 xl:scroll-px-[max(5rem,calc((100%-80rem)/2))]";

export function PhotoCarousel({
  title,
  headingLevel = 2,
  description,
  items,
  shape = "4:3",
  previousLabel = "Previous photo",
  nextLabel = "Next photo",
  className,
  ...props
}: PhotoCarouselProps) {
  const Heading = `h${headingLevel}` as const;
  const id = useId();
  const track = useRef<HTMLUListElement>(null);
  /** Where a button is taking it. A quick second press goes on from there. */
  const goal = useRef<number>(undefined);
  const pause = useRef<ReturnType<typeof setTimeout>>(undefined);
  const several = items.length > 1;
  const [ends, setEnds] = useState({ start: true, end: !several });
  const fits = ends.start && ends.end;

  function measure() {
    const strip = track.current;
    if (!strip) return;
    const at = goal.current ?? Math.abs(strip.scrollLeft);
    const start = at < 2;
    const end = at > strip.scrollWidth - strip.clientWidth - 2;
    setEnds((last) =>
      last.start === start && last.end === end ? last : { start, end },
    );
  }

  useEffect(() => {
    const strip = track.current;
    if (!strip) return;
    const observer = new ResizeObserver(() => {
      goal.current = undefined;
      measure();
    });
    observer.observe(strip);
    return () => {
      observer.disconnect();
      clearTimeout(pause.current);
    };
  }, [items.length, shape]);

  function go(direction: 1 | -1) {
    const strip = track.current;
    if (!strip) return;
    const places = getPlaces(strip);
    const at = goal.current ?? Math.abs(strip.scrollLeft);
    const next =
      direction === 1
        ? places.find((place) => place > at + 2)
        : places.findLast((place) => place < at - 2);
    if (next === undefined) return;
    goal.current = next;
    measure();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.scrollTo({
      // Counts down from 0 in right-to-left pages.
      left: getComputedStyle(strip).direction === "rtl" ? -next : next,
      behavior: calm ? "instant" : "smooth",
    });
    if (calm) strip.animate({ opacity: [0, 1] }, 150);
  }

  function letGo() {
    goal.current = undefined;
  }

  return (
    <section
      {...props}
      className={cn(
        "bg-background py-12 text-foreground md:py-16 xl:py-20",
        className,
      )}
    >
      <div className={edges}>
        <div className="flex items-end justify-between gap-6">
          <div className="min-w-0">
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
          </div>
          {several && (
            <div
              className={cn(
                "flex shrink-0 gap-2 max-md:hidden noscript:hidden",
                fits && "invisible",
              )}
            >
              <Arrow label={previousLabel} off={ends.start} back onClick={go} />
              <Arrow label={nextLabel} off={ends.end} onClick={go} />
            </div>
          )}
        </div>
      </div>
      <div className="relative mt-8 md:mt-10 xl:mt-12">
        <ul
          ref={track}
          // Swiped with a finger, so the keyboard has to get into it as well.
          tabIndex={fits ? undefined : 0}
          aria-labelledby={`${id}-title`}
          onScroll={() => {
            measure();
            clearTimeout(pause.current);
            pause.current = setTimeout(() => {
              letGo();
              measure();
            }, 150);
          }}
          onPointerDown={letGo}
          onWheel={letGo}
          onKeyDown={letGo}
          className={cn(
            "peer flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto overscroll-x-contain outline-none md:gap-6 xl:gap-8",
            edges,
          )}
        >
          {items.map(({ image, name, text }, index) => (
            <li
              key={index}
              className={cn(
                "shrink-0 snap-start",
                shapes[shape].width,
                !several && "max-md:w-full",
              )}
            >
              <div
                className={cn(
                  "relative overflow-hidden rounded-xl bg-muted [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover",
                  shapes[shape].photo,
                )}
              >
                {image}
              </div>
              {name && (
                <p className="mt-4 text-xl leading-snug font-semibold wrap-anywhere">
                  {name}
                </p>
              )}
              {text && (
                <p className="mt-1 max-w-[48ch] text-base text-pretty wrap-anywhere text-muted-foreground first-of-type:mt-4">
                  {text}
                </p>
              )}
            </li>
          ))}
        </ul>
        {/* Over the photos, which would cover the strip's own ring. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-1 -inset-y-2 rounded-xl outline-2 outline-ring not-peer-focus-visible:hidden"
        />
      </div>
    </section>
  );
}

/** How far each photo is from the start, up to the end of the strip. */
function getPlaces(strip: HTMLElement) {
  const most = strip.scrollWidth - strip.clientWidth;
  const isBackwards = getComputedStyle(strip).direction === "rtl";
  const starts = [...strip.children].map((child) => {
    const box = child.getBoundingClientRect();
    return isBackwards ? -box.right : box.left;
  });
  return starts.map((start) => Math.min(start - starts[0], most));
}

function Arrow({
  label,
  off,
  back = false,
  onClick,
}: {
  label: string;
  /** Nothing further that way. It keeps the focus. */
  off: boolean;
  back?: boolean;
  onClick: (direction: 1 | -1) => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={off || undefined}
      onClick={() => !off && onClick(back ? -1 : 1)}
      className={getButtonClass({
        variant: "outline",
        className:
          "size-11 touch-manipulation px-0 aria-disabled:cursor-default aria-disabled:opacity-40",
      })}
    >
      <svg
        aria-hidden
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(
          "size-5",
          back ? "rtl:-scale-x-100" : "-scale-x-100 rtl:scale-x-100",
        )}
      >
        <path d="M12 4.5 6.5 10l5.5 5.5" />
      </svg>
    </button>
  );
}
