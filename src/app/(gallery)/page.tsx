import Link from "next/link";
import { Cards, withoutFourthTile } from "@/gallery/cards";
import { LoadDemos } from "@/gallery/demo";
import { HomeSearch } from "@/gallery/home-search";
import { focusRing } from "@/gallery/styles";
import { TemplateTiles } from "@/gallery/template-tiles";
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
import { getPictureName } from "@/registry/pictures";
import { templates } from "@/registry/templates";

const headingClass = "min-w-0 text-4xl font-bold tracking-tight";
const viewAllClass = cn(
  "-mr-3 flex min-h-11 shrink-0 items-center rounded-lg px-3 text-base font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:text-foreground",
  focusRing,
);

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
        <h2 id={id} className={headingClass}>
          {name}
        </h2>
        {count >= rowSize && (
          <Link
            href={`/${id}`}
            className={cn(viewAllClass, count === rowSize && withoutFourthTile)}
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

const templateTiles = templates.map(
  ({ name, title, description, tags, demos }) => ({
    name,
    title,
    description,
    tags,
    pictures: demos.map((demo) =>
      getPictureName(name, demo.name, demos[0].name),
    ),
  }),
);

/** Their names only, so the home page doesn't download a font. */
function FontsRow() {
  return (
    <section aria-labelledby="fonts" className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h2 id="fonts" className={headingClass}>
          Fonts
        </h2>
        <Link href="/fonts" className={viewAllClass}>
          View all {fonts.length}
          <span className="sr-only"> fonts</span>
        </Link>
      </div>
      <ul className="-mx-2 flex flex-wrap gap-x-2">
        {fonts.map(({ name, title }) => (
          <li key={name}>
            <Link
              href={`/fonts/${name}`}
              className={cn(
                "flex min-h-11 items-center rounded-lg px-2 text-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:text-foreground",
                focusRing,
              )}
            >
              {title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A row for each category, or everything that matches the search. */
export default function HomePage() {
  const builtOn = toDay(new Date());
  const categories = groupByCategory(catalog);

  return (
    <>
      <h1 className="sr-only">Components</h1>
      <LoadDemos names={getLiveNames(categories.flatMap(getFeatured))} />
      <HomeSearch
        entries={catalog}
        fonts={fontTiles}
        templates={templateTiles}
        builtOn={builtOn}
      >
        <div className="flex flex-col gap-16">
          <section aria-labelledby="templates" className="flex flex-col gap-6">
            <h2 id="templates" className={headingClass}>
              Templates
            </h2>
            <TemplateTiles templates={templateTiles} />
          </section>
          {categories.map((category) => (
            <CategoryRow
              key={category.name}
              category={category}
              builtOn={builtOn}
            />
          ))}
          <FontsRow />
        </div>
      </HomeSearch>
    </>
  );
}
