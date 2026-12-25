"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { getButtonClass } from "@/library/button/button";
import { SegmentedControl } from "@/library/segmented-control/segmented-control";

export type HeroMotionScene = {
  /** Its name on the switch. */
  label: string;
  /** The large time, as it should be read. */
  time: string;
  /** What is under the time. What both scenes share stays in its place. */
  content: ReactNode;
};

export interface HeroMotionProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  /** The headline. It stays on the night side and never moves. */
  title: ReactNode;
  /** The headline's level on the page. */
  headingLevel?: 1 | 2 | 3;
  /** What it is, in one sentence. */
  description?: ReactNode;
  /** The night, then the morning that rises over it. */
  scenes: readonly [night: HeroMotionScene, morning: HeroMotionScene];
  /** One or two links that look like buttons. */
  actions?: readonly { label: ReactNode; href: string }[];
  /** Lets the morning come by itself, once, a moment after it is seen. */
  autoPlay?: boolean;
  /** How long the sun takes to rise, in milliseconds. */
  duration?: number;
  /** What screen readers call the switch. */
  switchLabel?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

/* The sun is one circle, cut out of the morning. It rises without changing
   size: from under the bottom edge on phones, from the bottom corner on wide
   screens. With less motion, without scripts and on paper it is simply up. */
const styles = `
.hero-motion-sun {
  --sun: 130cqw;
  --sun-up: circle(var(--sun) at 50% var(--sun));
  --sun-down: circle(var(--sun) at 50% calc(100% + var(--sun)));
  clip-path: var(--sun-down);
  transition: clip-path var(--rise) cubic-bezier(0.33, 0, 0.2, 1);
}
@media (width >= 64rem) {
  .hero-motion-sun {
    --sun: calc(100cqw + 16rem);
    --sun-up: circle(var(--sun) at var(--sun) 84%);
    --sun-down: circle(var(--sun) at calc(var(--sun) + 60%) calc(100% + var(--sun)));
  }
}
.hero-motion-sun[data-up="true"] { clip-path: var(--sun-up); }
.hero-motion-sun[data-up="false"] { transition-duration: calc(var(--rise) * 0.7); }
.hero-motion-stage:has(.hero-motion-switch :focus-visible) .hero-motion-copy label:has(:checked) {
  outline: 2px solid var(--ring);
  outline-offset: 1px;
}
@media (prefers-reduced-motion: reduce) {
  .hero-motion-sun { clip-path: var(--sun-up); transition: opacity 150ms; }
  .hero-motion-sun[data-up="false"] { opacity: 0; transition-duration: 150ms; }
}
@media print {
  .hero-motion-sun { clip-path: var(--sun-up); }
  .hero-motion-switch, .hero-motion-copy { display: none; }
}
@media (scripting: none) {
  .hero-motion-sun { clip-path: var(--sun-up); }
  .hero-motion-switch, .hero-motion-copy { visibility: hidden; }
}
`;

const subscribeToNothing = () => () => {};

/** How long it is seen before the sun comes up, in milliseconds. */
const wait = 1200;

const lessMotion = "(prefers-reduced-motion: reduce)";
function onMotionChange(update: () => void) {
  const query = matchMedia(lessMotion);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

export function HeroMotion({
  title,
  headingLevel = 1,
  description,
  scenes,
  actions = [],
  autoPlay = true,
  duration = 900,
  switchLabel = "Time of day",
  linkComponent: Link = "a",
  className,
  ...props
}: HeroMotionProps) {
  const Heading = `h${headingLevel}` as const;
  const stage = useRef<HTMLDivElement>(null);
  const [night, morning] = scenes;
  /** Nothing until it has played or someone has chosen. */
  const [chosen, setChosen] = useState<"night" | "morning">();
  const reducedMotion = useSyncExternalStore(
    onMotionChange,
    () => matchMedia(lessMotion).matches,
    () => false,
  );
  /** False in the server's HTML, and until the scripts have taken over. */
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const isUp = chosen ? chosen === "morning" : reducedMotion;
  const waits = autoPlay && !reducedMotion && !chosen;

  useEffect(() => {
    const box = stage.current;
    if (!waits || !box) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let inSight = false;
    function update() {
      clearTimeout(timer);
      if (inSight && !document.hidden) {
        timer = setTimeout(() => setChosen("morning"), wait);
      }
    }
    // Enough of it to see it happen, also where it is taller than the screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        const next =
          entry.intersectionRatio >= 0.5 ||
          entry.intersectionRect.height >= innerHeight * 0.4;
        if (next === inSight) return;
        inSight = next;
        update();
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6] },
    );
    observer.observe(box);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [waits]);

  /** Someone is using it, so nothing changes by itself any more. */
  function takeOver() {
    setChosen((now) => now ?? (isUp ? "morning" : "night"));
  }

  const options = [
    { value: "night", label: night.label },
    { value: "morning", label: morning.label },
  ];
  const place = "absolute bottom-8 left-4 md:left-8 lg:bottom-16 lg:left-40";
  /** What the switch looks like by night or by day. The sun cuts it with the rest. */
  const copy = (
    <div inert aria-hidden className={cn("hero-motion-copy", place)}>
      <SegmentedControl
        label={switchLabel}
        value={isUp ? "morning" : "night"}
        options={options}
      />
    </div>
  );
  const scene =
    "relative col-start-1 row-start-1 px-4 pt-20 pb-28 md:px-8 md:pt-28 lg:pt-32 lg:pr-[max(2rem,calc(50vw-40rem))] lg:pb-32 lg:pl-40 xl:pr-[max(5rem,calc(50vw-40rem))]";

  return (
    <section
      {...props}
      className={cn(
        // The class is for projects that set the mode with one.
        "dark relative flex flex-col bg-background text-foreground [color-scheme:dark] lg:min-h-[max(40rem,min(92svh,50rem))]",
        className,
      )}
      style={{ "--rise": `${duration}ms`, ...props.style } as CSSProperties}
    >
      <style href="hero-motion" precedence="component">
        {styles}
      </style>
      <div className="px-4 pt-12 pb-8 md:px-8 md:pt-16 md:pb-12 lg:pointer-events-none lg:relative lg:z-10 lg:flex lg:grow lg:pt-32 lg:pb-16 xl:px-20">
        <div className="mx-auto w-full max-w-7xl">
          <div className="flex flex-col items-start gap-6 lg:pointer-events-auto lg:w-1/3 xl:w-5/12">
            <Heading className="text-4xl leading-[1.05] font-bold tracking-[-0.03em] text-balance wrap-anywhere md:text-6xl md:leading-none lg:text-4xl lg:leading-[1.05] xl:text-6xl xl:leading-none">
              {title}
            </Heading>
            {description && (
              <p className="max-w-sm text-lg text-balance wrap-anywhere xl:text-xl">
                {description}
              </p>
            )}
            {actions.length > 0 && (
              <div className="flex w-full flex-wrap gap-3 lg:mt-2">
                {actions.map(({ label, href }, index) => (
                  <Link
                    key={href}
                    href={href}
                    className={getButtonClass({
                      variant: index === 0 ? "primary" : "secondary",
                      size: "lg",
                      className: "grow px-4 sm:grow-0 sm:px-6",
                    })}
                  >
                    {label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        ref={stage}
        onFocus={takeOver}
        className="hero-motion-stage [container-type:inline-size] relative overflow-clip lg:absolute lg:inset-y-0 lg:right-0 lg:left-[calc(50%-9rem)]"
      >
        <div className="grid h-full">
          <Scene
            {...night}
            inert={ready && isUp}
            // Without scripts it lies under the morning.
            className={cn(scene, "noscript:invisible")}
            copy={copy}
          />
          <Scene
            {...morning}
            // Until the scripts run, the morning may be all there is.
            inert={ready && !isUp}
            data-up={chosen || reducedMotion ? isUp : undefined}
            copy={copy}
            className={cn(
              scene,
              "hero-motion-sun light bg-background text-foreground [color-scheme:light]",
            )}
          />
        </div>
        <div
          onPointerDown={takeOver}
          // The one that works lies unseen over the two that show.
          className={cn("hero-motion-switch opacity-0", place)}
        >
          <SegmentedControl
            label={switchLabel}
            value={isUp ? "morning" : "night"}
            onValueChange={(next) =>
              setChosen(next === "morning" ? "morning" : "night")
            }
            options={options}
          />
        </div>
      </div>
    </section>
  );
}

function Scene({
  label,
  time,
  content,
  copy,
  className,
  ...props
}: HeroMotionScene & { inert: boolean; copy: ReactNode; className: string }) {
  return (
    <div {...props} role="group" aria-label={label} className={className}>
      <p className="text-8xl leading-none font-bold tracking-[-0.03em] tabular-nums xl:text-9xl xl:leading-none">
        {time}
      </p>
      <div className="mt-6 max-w-lg text-xl text-pretty wrap-anywhere xl:mt-10 xl:text-2xl">
        {content}
      </div>
      {copy}
    </div>
  );
}
