import Link from "next/link";
import { Cards, withoutFourthTile } from "@/gallery/cards";
import { LoadDemos } from "@/gallery/demo";
import { HomeSearch } from "@/gallery/home-search";
import { focusRing } from "@/gallery/styles";
import { cn } from "@/lib/utils";
import { toDay } from "@/registry/badge";
import { catalog, type Entry } from "@/registry/catalog";
import { getLiveNames } from "@/registry/define";
import { fonts } from "@/registry/fonts";
import {
  getFeatured,
  groupByCategory,
  rowSize,
  toSlug,
  type Category,
} from "@/registry/groups";

/** A category on the home page: its heading and one row of picks. */
function CategoryRow({
  category,
  builtOn,
}: {
  category: Category<Entry>;
  builtOn: string;
}) {
  const { name, count } = category;
  const id = toSlug(name);

  return (
    <section aria-labelledby={id} className="@container flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h2 id={id} className="min-w-0 text-4xl font-bold tracking-tight">
          {name}
        </h2>
        {count >= rowSize && (
          <Link
            href={`/${id}`}
            className={cn(
              "-mr-3 flex min-h-11 shrink-0 items-center rounded-lg px-3 text-base font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:text-foreground",
              focusRing,
              count === rowSize && withoutFourthTile,
            )}
          >
            View all {count}
            <span className="sr-only"> {name.toLowerCase()}</span>
          </Link>
        )}
      </div>
      <Cards entries={getFeatured(category)} builtOn={builtOn} oneRow />
    </section>
  );
}

/** What the search needs of each font. */
const fontTiles = fonts.map(
  ({ name, title, description, group, tags, whenToUse, headline, line }) => ({
    name,
    title,
    description,
    group,
    tags,
    whenToUse,
    headline,
    line,
  }),
);

/** A row for each category, or everything that matches the search. */
export default function HomePage() {
  const builtOn = toDay(new Date());
  const categories = groupByCategory(catalog);

  return (
    <>
      <h1 className="sr-only">Components</h1>
      <LoadDemos names={getLiveNames(categories.flatMap(getFeatured))} />
      <HomeSearch entries={catalog} fonts={fontTiles} builtOn={builtOn}>
        <div className="flex flex-col gap-16">
          {categories.map((category) => (
            <CategoryRow
              key={category.name}
              category={category}
              builtOn={builtOn}
            />
          ))}
        </div>
      </HomeSearch>
    </>
  );
}
