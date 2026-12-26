import type { ReactNode } from "react";
import { Skeleton } from "@/library/skeleton/skeleton";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { linkClass } from "./styles";

export type PhoneListItem = {
  id: string;
  title: string;
  href?: string;
  /** Beside the title. */
  badge?: ReactNode;
  detail?: ReactNode;
  /** At the end of the row, where the thumb is. */
  end?: ReactNode;
};

/** Takes the place of a table where there is no room for all its columns.
    `className` says from which width on the table is there. */
export function PhoneList({
  label,
  items,
  loadingRows = 0,
  loadingLines = 1,
  isLate = false,
  className,
}: {
  label: string;
  items: PhoneListItem[];
  /** How many grey rows stand there instead. */
  loadingRows?: number;
  /** How many lines of detail each of them has. */
  loadingLines?: number;
  /** Dims what is there while something else comes. */
  isLate?: boolean;
  className: string;
}) {
  return (
    <ul
      aria-label={label}
      aria-busy={loadingRows > 0 || isLate || undefined}
      className={`divide-y divide-border border-y border-border transition-opacity duration-150 ${isLate ? "opacity-60 delay-150" : ""} ${className}`}
    >
      {Array.from({ length: loadingRows }, (_, index) => (
        <li key={index} className="py-3">
          <Skeleton lines={1} className="w-44" />
          <div className="text-sm">
            <Skeleton lines={loadingLines} className="max-w-40" />
          </div>
        </li>
      ))}
      {items.map(({ id, title, href, badge, detail, end }) => (
        <li key={id} className="flex items-center gap-4 py-3">
          <div className="min-w-0 grow">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {href ? (
                <SiteLink href={href} className={linkClass}>
                  {title}
                </SiteLink>
              ) : (
                <span className="font-medium wrap-anywhere">{title}</span>
              )}
              {badge}
            </div>
            {detail && (
              <div className="text-sm text-pretty wrap-anywhere text-muted-foreground">
                {detail}
              </div>
            )}
          </div>
          {end && <div className="shrink-0 tabular-nums">{end}</div>}
        </li>
      ))}
    </ul>
  );
}
