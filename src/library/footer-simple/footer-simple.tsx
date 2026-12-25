import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface FooterSimpleProps extends Omit<
  ComponentProps<"footer">,
  "children"
> {
  /** The name or a logo. */
  logo: ReactNode;
  /** Where the logo leads. */
  homeHref?: string;
  /** Three to six links. */
  links?: readonly { label: ReactNode; href: string }[];
  /** What screen readers call the list of links. */
  linksLabel?: string;
  /** The last thing you say. */
  line?: ReactNode;
  /** A theme switch, right behind the line. */
  themeToggle?: ReactNode;
  /** The year or the small print. */
  legal?: ReactNode;
  /** The line at the far end, or everything from the left. */
  align?: "spread" | "start";
  /** A line above, for when the section before has the same ground. */
  border?: boolean;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

export function FooterSimple({
  logo,
  homeHref = "/",
  links = [],
  linksLabel = "Footer",
  line,
  themeToggle,
  legal,
  align = "spread",
  border = false,
  linkComponent: Link = "a",
  className,
  ...props
}: FooterSimpleProps) {
  const focusRing =
    "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  return (
    <footer
      {...props}
      className={cn(
        "bg-background px-4 py-8 text-foreground md:px-8 md:py-6 xl:px-20",
        border && "border-t border-border",
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto flex w-full max-w-7xl flex-col gap-y-4 md:min-h-12 md:flex-row md:flex-wrap md:items-center md:gap-x-8 md:gap-y-2",
        )}
      >
        <Link
          href={homeHref}
          className={cn(
            "inline-flex min-h-11 max-w-full items-center self-start text-xl leading-tight font-bold tracking-[-0.02em] wrap-anywhere md:self-center",
            focusRing,
          )}
        >
          {logo}
        </Link>
        {links.length > 0 && (
          <nav aria-label={linksLabel} className="min-w-0">
            <ul className="grid grid-cols-2 gap-x-6 md:flex md:flex-wrap">
              {links.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className={cn(
                      "inline-flex min-h-11 items-center text-base underline-offset-4 wrap-anywhere hover:underline",
                      focusRing,
                    )}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {(line || themeToggle) && (
          <div
            className={cn(
              "flex min-w-0 items-center gap-3 max-md:justify-between",
              align === "spread" && "md:ml-auto",
            )}
          >
            {line && (
              <p className="min-w-0 text-base text-pretty wrap-anywhere">
                {line}
              </p>
            )}
            {/* The picture on the switch lines up with the edge, not its room. */}
            {themeToggle && <span className="max-md:-mr-3">{themeToggle}</span>}
          </div>
        )}
        {legal && (
          <p className="text-sm text-muted-foreground tabular-nums">{legal}</p>
        )}
      </div>
    </footer>
  );
}
