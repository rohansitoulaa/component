import type { Metadata } from "next";
import Link from "next/link";
import { collectionPath, readAddress } from "@/gallery/icons/address";
import { IconCollection } from "@/gallery/icons/collection";
import {
  getAllNotices,
  getCount,
  getFirstView,
  getLibraries,
} from "@/gallery/icons/first-view";
import { focusRing } from "@/gallery/styles";
import { getDataUrl } from "@/icons/data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Icon collection" };

const linkClass = cn(
  "rounded-sm underline decoration-input underline-offset-3 transition-colors hover:text-foreground",
  focusRing,
);

function Facts() {
  const libraries = getLibraries();
  const licences = `${collectionPath}/licences`;

  if (libraries.length > 1) {
    return (
      <>
        {getCount()} from {libraries.length} libraries.{" "}
        <Link href={licences} className={linkClass}>
          Licences
        </Link>
      </>
    );
  }
  const [library] = libraries;
  const names = new Set(getAllNotices(library).map(({ licence }) => licence));
  return (
    <>
      {getCount()} from{" "}
      <a href={library.url} className={linkClass}>
        {library.name}
      </a>
      , under the{" "}
      <Link href={licences} className={linkClass}>
        {new Intl.ListFormat("en-GB").format(names)}{" "}
        {names.size === 1 ? "licence" : "licences"}
      </Link>
      .
    </>
  );
}

export default async function IconCollectionPage({
  searchParams,
}: PageProps<"/icons/collection">) {
  const asked = await searchParams;
  const first = getFirstView(
    readAddress({
      get: (name) => [asked[name]].flat()[0] ?? null,
    }),
  );

  return (
    <article className="flex flex-col gap-4 xl:gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
          Icon collection
        </h1>
        <p className="text-base text-pretty text-muted-foreground">
          <Facts />
        </p>
      </header>
      <IconCollection
        dataUrl={getDataUrl()}
        libraries={getLibraries()}
        first={first}
      />
    </article>
  );
}
