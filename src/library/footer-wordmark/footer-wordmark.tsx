"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { LineDraw } from "@/library/line-draw/line-draw";

export type FooterWordmarkLink = { label: ReactNode; href: string };

export interface FooterWordmarkProps extends Omit<
  ComponentProps<"footer">,
  "children"
> {
  /** The word across the page, 3 to 16 letters. */
  name: string;
  /** The whole name as text, which is what screen readers hear. */
  fullName?: ReactNode;
  /** An SVG path drawn over the name, on a field of 1280 by 160. It may dip below that, into the letters. Null leaves it out. */
  line?: string | null;
  /** Phone, email and address, in the order people need them. */
  details?: readonly { label: ReactNode; href?: string }[];
  /** The pages worth a link down here. */
  links?: readonly FooterWordmarkLink[];
  /** What screen readers call the list of links. */
  linksLabel?: string;
  /** One line under the full name. */
  legal?: ReactNode;
  /** How much of the letters the end of the page cuts off, in percent. */
  crop?: number;
  /** Always dark, or the colours of the page. */
  tone?: "dark" | "plain";
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

/** A ridge, a valley, and a second ridge with a chimney. */
const roof = "M8 152 320 36 560 116 800 24 928 58V10h72v68l272 74";

/** Height of the tallest letters, and where they stand in a line one em high. */
const letterHeight = 0.72;
const baseline = 0.83;
/** How far the tails of g, j, p, q and y hang down. */
const tail = 0.2;

/** About how wide the word is, in em, until it has been measured. */
function guessWidth(name: string) {
  let width = 0.03;
  for (const letter of name) {
    if (/[iljtfrI.,'’ ]/.test(letter)) width += 0.34;
    else if (/[mwMW]/.test(letter)) width += 0.86;
    else if (/[A-Z0-9&]/.test(letter)) width += 0.62;
    else width += 0.55;
  }
  return Math.max(width, 0.5);
}

const link =
  "rounded-sm decoration-1 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring hover:underline";

export function FooterWordmark({
  name,
  fullName = name,
  line = roof,
  details = [],
  links = [],
  linksLabel = "Footer",
  legal,
  crop = 8,
  tone = "dark",
  linkComponent: Link = "a",
  className,
  ...props
}: FooterWordmarkProps) {
  const word = useRef<HTMLSpanElement>(null);
  const [measured, setMeasured] = useState<{ name: string; width: number }>();
  const width = measured?.name === name ? measured.width : guessWidth(name);

  useLayoutEffect(() => {
    const element = word.current;
    if (!element) return;
    const measure = () => {
      const size = parseFloat(getComputedStyle(element).fontSize);
      const next = element.getBoundingClientRect().width / size;
      if (!(next > 0)) return;
      setMeasured((last) =>
        // Some fonts get slightly wider or narrower with size. Close is enough.
        last?.name === name && Math.abs(last.width - next) < next * 0.003
          ? last
          : { name, width: next },
      );
    };
    measure();
    // Runs again when the web font arrives and when the page changes width.
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [name]);

  const depth = /[gjpqyQ]/.test(name) ? tail : 0;
  const shown = letterHeight + depth - (letterHeight * crop) / 100;

  return (
    <footer
      {...props}
      className={cn(
        "overflow-y-clip bg-background px-4 pt-12 text-foreground md:px-8 md:pt-16 xl:px-20 xl:pt-20",
        // The class is for projects that set the mode with one.
        tone === "dark" && "dark [color-scheme:dark]",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="grid gap-x-6 gap-y-8 lg:grid-cols-12 xl:gap-x-8">
          <div className="flex flex-col gap-2 lg:col-span-4">
            <p className="text-xl font-semibold wrap-anywhere">{fullName}</p>
            {legal && (
              <p className="max-w-sm text-base text-pretty wrap-anywhere text-muted-foreground">
                {legal}
              </p>
            )}
          </div>
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-8">
            {details.length > 0 && (
              <ul className="flex flex-col gap-x-8 text-lg md:flex-row md:flex-wrap">
                {details.map(({ label, href }, index) => (
                  <li
                    key={index}
                    className="flex min-h-11 items-center wrap-anywhere tabular-nums md:min-h-8"
                  >
                    {href ? (
                      <a href={href} className={cn("py-2 md:py-0", link)}>
                        {label}
                      </a>
                    ) : (
                      label
                    )}
                  </li>
                ))}
              </ul>
            )}
            {links.length > 0 && (
              <nav aria-label={linksLabel}>
                <ul className="flex flex-wrap gap-x-6">
                  {links.map(({ label, href }) => (
                    <li
                      key={href}
                      className="flex min-h-11 items-center md:min-h-8"
                    >
                      <Link
                        href={href}
                        className={cn(
                          "py-2 text-base wrap-anywhere text-muted-foreground transition-colors duration-(--duration) ease-(--ease) motion-reduce:transition-none md:py-0 hover:text-foreground",
                          link,
                        )}
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </div>

        <div
          aria-hidden
          className="@container mt-12 select-none xl:mt-16"
          style={
            {
              // As wide as the page, unless a short name would fill the screen.
              "--letter": `min(${(100 / width).toFixed(2)}cqi, 28rem)`,
            } as CSSProperties
          }
        >
          {line && (
            <LineDraw duration={900}>
              <svg
                viewBox="0 0 1280 160"
                fill="none"
                stroke="var(--primary)"
                strokeWidth="12"
                strokeLinejoin="round"
                strokeLinecap="round"
                className="relative block h-auto w-full overflow-visible"
              >
                <path d={line} />
              </svg>
            </LineDraw>
          )}
          <div
            // Keeps the margin of the word inside, where it trims the line.
            className="flow-root overflow-y-clip"
            style={{ height: `calc(var(--letter) * ${shown.toFixed(3)})` }}
          >
            <span
              ref={word}
              className="block w-max pr-[0.03em] leading-none font-extrabold tracking-[-0.04em] whitespace-nowrap"
              style={{
                fontSize: "var(--letter)",
                marginTop: `${(letterHeight - baseline).toFixed(2)}em`,
              }}
            >
              {name}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
