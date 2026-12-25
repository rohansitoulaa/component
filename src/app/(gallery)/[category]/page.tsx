import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Cards } from "@/gallery/cards";
import { LoadDemos } from "@/gallery/demo";
import { CollectionCard } from "@/gallery/icons/collection-card";
import { getCount } from "@/gallery/icons/first-view";
import { toDay } from "@/registry/badge";
import { catalog } from "@/registry/catalog";
import { getLiveNames } from "@/registry/define";
import { groupByCategory, toSlug } from "@/registry/groups";

export const dynamicParams = false;

const categories = groupByCategory(catalog);

function findCategory(slug: string) {
  return categories.find(({ name }) => toSlug(name) === slug);
}

export function generateStaticParams() {
  return categories.map(({ name }) => ({ category: toSlug(name) }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[category]">): Promise<Metadata> {
  return { title: findCategory((await params).category)?.name };
}

export default async function CategoryPage({
  params,
}: PageProps<"/[category]">) {
  const category = findCategory((await params).category);
  if (!category) notFound();

  const { name, count, groups } = category;
  const builtOn = toDay(new Date());

  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
          {name}
        </h1>
        <p className="text-base text-muted-foreground">
          {count} {count === 1 ? "component" : "components"}
          {name === "Icons" && ` and ${getCount()}`}
        </p>
      </header>
      <LoadDemos names={getLiveNames(groups.flatMap(({ items }) => items))} />
      {groups.map((group) => (
        <section key={group.name ?? ""} className="flex flex-col gap-4">
          {group.name && (
            <h2 className="text-2xl font-semibold">{group.name}</h2>
          )}
          <Cards entries={group.items} builtOn={builtOn}>
            {name === "Icons" && <CollectionCard />}
          </Cards>
        </section>
      ))}
    </article>
  );
}
