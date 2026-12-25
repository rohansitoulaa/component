import type { ReactNode } from "react";
import Link from "next/link";
import type { Entry } from "@/registry/catalog";
import { getDefaults } from "@/registry/define";
import { cn } from "@/lib/utils";
import { Badge } from "./badge";
import { Demo } from "./demo";
import { SectionPicture } from "./section-picture";
import { focusRing } from "./styles";

/* A tile is at least 18rem wide, with 1rem between two. So a list of 37rem has
   two columns, one of 56rem three and one of 75rem four. */

/** Hides the fourth tile where it would start a row of its own. */
const fourthTile =
  "nth-4:hidden @min-[37rem]:nth-4:grid @min-[56rem]:nth-4:hidden @min-[75rem]:nth-4:grid";
/** The opposite, for what is only needed while the fourth tile is hidden. */
export const withoutFourthTile =
  "@min-[37rem]:hidden @min-[56rem]:flex @min-[75rem]:hidden";

export function Cards({
  entries,
  builtOn,
  oneRow = false,
  children,
}: {
  entries: Entry[];
  builtOn: string;
  oneRow?: boolean;
  /** More tiles after the entries. */
  children?: ReactNode;
}) {
  // Small beside other components, for one row of equal tiles.
  const isLarge = !oneRow && entries.every(({ preview }) => preview);

  return (
    <ul
      className={cn(
        "grid gap-4",
        isLarge
          ? "lg:grid-cols-2"
          : "grid-cols-[repeat(auto-fill,minmax(min(18rem,100%),1fr))]",
      )}
    >
      {entries.map((entry) => (
        <li
          key={entry.name}
          className={cn(
            "sheen-border row-span-2 grid min-w-0 grid-rows-subgrid gap-y-0 rounded-xl border border-border bg-card text-card-foreground",
            oneRow && fourthTile,
          )}
        >
          {entry.preview ? (
            <SectionPicture
              name={entry.name}
              title={entry.title}
              sizes={
                isLarge
                  ? "(width < 64rem) 100vw, 40rem"
                  : "(width < 40rem) 100vw, 24rem"
              }
            />
          ) : (
            <div className="flex min-h-36 min-w-0 items-center justify-center overflow-hidden rounded-t-xl p-4">
              <Demo name={entry.name} values={getDefaults(entry.options)} />
            </div>
          )}
          <Link
            href={`/components/${entry.name}`}
            className={cn(
              "flex min-w-0 flex-col gap-1 rounded-b-xl border-t border-border px-4 py-3 transition-colors hover:bg-muted",
              focusRing,
              "focus-visible:-outline-offset-2",
            )}
          >
            <span className="flex items-center justify-between gap-2 text-base font-semibold">
              {entry.title}
              <Badge entry={entry} builtOn={builtOn} />
            </span>
            <span className="text-sm leading-snug text-pretty text-muted-foreground">
              {entry.description}
            </span>
          </Link>
        </li>
      ))}
      {children}
    </ul>
  );
}
