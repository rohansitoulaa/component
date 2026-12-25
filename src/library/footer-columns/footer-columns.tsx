import {
  useId,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type FooterColumnsLink = {
  label: ReactNode;
  href: string;
  /** The page the reader is on. */
  current?: boolean;
  /** It leads to another site. Screen readers hear so. */
  external?: boolean;
};

export type FooterColumnsGroup = {
  title: ReactNode;
  links: readonly FooterColumnsLink[];
};

export interface FooterColumnsProps extends Omit<
  ComponentProps<"footer">,
  "children"
> {
  /** The name or a logo. */
  logo: ReactNode;
  /** Where the logo leads. */
  homeHref?: string;
  /** Under the logo: an address, an email, a line about the name. */
  address?: ReactNode;
  /** Two to five columns, in the order people need them. */
  groups: readonly FooterColumnsGroup[];
  /** How many stand side by side on a wide screen. As many as there are, unless you say so. */
  columns?: 2 | 3 | 4 | 5;
  /** The last row: the year, the small print, a note on prices. */
  legal?: readonly { label: ReactNode; href?: string }[];
  /** The ground. */
  tone?: "muted" | "dark" | "plain";
  /** What screen readers call the columns. */
  navLabel?: string;
  /** What screen readers hear after a link to another site. */
  externalLabel?: string;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

const tones = {
  muted: "bg-muted",
  // The class is for projects that set the mode with one.
  dark: "dark bg-background [color-scheme:dark]",
  plain: "bg-background",
};

const across = {
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  5: "md:grid-cols-3 xl:grid-cols-5",
};

const link =
  "rounded-sm decoration-1 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function FooterColumns({
  logo,
  homeHref = "/",
  address,
  groups,
  columns = Math.min(Math.max(groups.length, 2), 5) as 2 | 3 | 4 | 5,
  legal = [],
  tone = "muted",
  navLabel = "Footer",
  externalLabel = "opens another site",
  linkComponent: Link = "a",
  className,
  ...props
}: FooterColumnsProps) {
  const id = useId();

  return (
    <footer
      {...props}
      className={cn(
        "px-4 pt-12 pb-6 text-foreground md:px-8 md:pt-16 xl:px-20 xl:pt-20",
        tones[tone],
        className,
      )}
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12 xl:gap-x-8">
          <div className="flex min-w-0 flex-col items-start gap-3 lg:col-span-3">
            <Link
              href={homeHref}
              className="inline-flex min-h-11 max-w-full items-center rounded-md text-2xl leading-tight font-bold tracking-[-0.02em] wrap-anywhere focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:min-h-0"
            >
              {logo}
            </Link>
            {address && (
              <div className="max-w-xs text-base text-pretty wrap-anywhere text-muted-foreground [&_a]:rounded-sm [&_a]:py-3.5 md:[&_a]:py-1 [&_a]:text-foreground [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-4 [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-2 [&_a]:focus-visible:outline-ring">
                {address}
              </div>
            )}
          </div>
          <nav
            aria-label={navLabel}
            className={cn(
              "grid min-w-0 grid-cols-2 gap-x-6 gap-y-10 lg:col-span-8 lg:col-start-5 xl:gap-x-8",
              across[columns],
            )}
          >
            {groups.map(({ title, links }, index) => (
              <div key={index} className="min-w-0">
                <p
                  id={`${id}-${index}`}
                  className="text-xl leading-tight font-semibold text-balance wrap-anywhere"
                >
                  {title}
                </p>
                <ul aria-labelledby={`${id}-${index}`} className="mt-2 md:mt-3">
                  {links.map(({ label, href, current, external }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={current ? "page" : undefined}
                        rel={external ? "noreferrer" : undefined}
                        className={cn(
                          "inline-flex min-h-11 max-w-full items-center py-1 text-base leading-snug wrap-anywhere md:min-h-9",
                          link,
                          current && "font-semibold",
                        )}
                      >
                        <span className="min-w-0">
                          {label}
                          {external && (
                            <span className="sr-only">, {externalLabel}</span>
                          )}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        {legal.length > 0 && (
          <ul className="mt-10 flex flex-wrap items-center gap-x-6 border-t border-border pt-4 text-sm text-muted-foreground tabular-nums md:mt-16">
            {legal.map(({ label, href }, index) => (
              <li
                key={index}
                className="flex min-h-11 items-center wrap-anywhere md:min-h-8"
              >
                {href ? (
                  <Link
                    href={href}
                    className={cn(
                      "inline-flex min-h-11 items-center hover:text-foreground md:min-h-8",
                      link,
                    )}
                  >
                    {label}
                  </Link>
                ) : (
                  label
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </footer>
  );
}
