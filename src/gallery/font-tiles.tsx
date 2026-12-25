import Link from "next/link";
import type { FontEntry } from "@/registry/fonts";
import { cn } from "@/lib/utils";
import { Sample } from "./font-sample";
import { focusRing } from "./styles";

/** What the search needs to know about a font. */
export type FontTile = Pick<
  FontEntry,
  | "name"
  | "title"
  | "description"
  | "group"
  | "tags"
  | "whenToUse"
  | "headline"
  | "line"
>;

/** Fonts among the search results. Loaded by the first search that finds one. */
export default function FontTiles({ fonts }: { fonts: FontTile[] }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(18rem,100%),1fr))] gap-4">
      {fonts.map(({ name, title, description, headline, line }) => (
        <li
          key={name}
          className="sheen-border row-span-2 grid min-w-0 grid-rows-subgrid gap-y-0 rounded-xl border border-border bg-card text-card-foreground"
        >
          <div className="flex min-h-36 min-w-0 items-center p-4">
            <Sample
              font={name}
              {...headline}
              className="text-3xl leading-tight text-balance"
            >
              {line}
            </Sample>
          </div>
          <Link
            href={`/fonts/${name}`}
            className={cn(
              "flex min-w-0 flex-col gap-1 rounded-b-xl border-t border-border px-4 py-3 transition-colors hover:bg-muted",
              focusRing,
              "focus-visible:-outline-offset-2",
            )}
          >
            <span className="text-base font-semibold">{title}</span>
            <span className="text-sm leading-snug text-pretty text-muted-foreground">
              {description}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
