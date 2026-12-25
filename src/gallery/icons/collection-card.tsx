import Link from "next/link";
import { getDrawing } from "@/icons/data";
import { IconPlayer } from "@/icons/icon-player";
import { cn } from "@/lib/utils";
import { focusRing } from "../styles";
import { collectionPath } from "./address";
import { getTotals } from "./first-view";

const shown = [
  "bell",
  "credit-card",
  "sun",
  "heart",
  "mail-check",
  "volume",
  "map-pin",
  "lock",
  "rocket",
  "coffee",
  "calendar-days",
  "feather",
];

/** The way to the icon collection, in the form of the other cards. */
export function CollectionCard() {
  const drawings = shown.flatMap(
    (slug) => getDrawing(`lucide-animated-${slug}`) ?? [],
  );
  return (
    <li className="sheen-border row-span-2 grid min-w-0 grid-rows-subgrid gap-y-0 rounded-xl border border-border bg-card text-card-foreground">
      <div className="flex min-h-36 min-w-0 items-center justify-center rounded-t-xl p-4">
        <div className="grid grid-cols-6 gap-x-5 gap-y-6">
          {drawings.map((drawing) => (
            <IconPlayer
              key={drawing.id}
              drawing={drawing}
              size={28}
              listens={false}
            />
          ))}
        </div>
      </div>
      <Link
        href={collectionPath}
        className={cn(
          "flex min-w-0 flex-col gap-1 rounded-b-xl border-t border-border px-4 py-3 transition-colors hover:bg-muted",
          focusRing,
          "focus-visible:-outline-offset-2",
        )}
      >
        <span className="text-base font-semibold">Icon collection</span>
        <span className="text-sm leading-snug text-pretty text-muted-foreground">
          {getTotals().icons.toLocaleString("en-GB")} animated icons, sorted by
          what they are for.
        </span>
      </Link>
    </li>
  );
}
