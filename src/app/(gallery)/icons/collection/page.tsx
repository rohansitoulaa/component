import type { Metadata } from "next";
import Link from "next/link";
import { collectionPath, readAddress } from "@/gallery/icons/address";
import { IconCollection } from "@/gallery/icons/collection";
import {
  getFirstView,
  getLibraries,
  getTotals,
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
  const { icons, versions } = getTotals();
  const libraries = getLibraries();
  const count = `${icons.toLocaleString("en-GB")} icons${
    versions === icons ? "" : ` in ${versions.toLocaleString("en-GB")} versions`
  }`;
  const licences = `${collectionPath}/licences`;

  if (libraries.length > 1) {
    return (
      <>
        {count}, from {libraries.length} libraries.{" "}
        <Link href={licences} className={linkClass}>
          Licences
        </Link>
      </>
    );
  }
  const [{ name, url, licence }] = libraries;
  return (
    <>
      {count} from{" "}
      <a href={url} className={linkClass}>
        {name}
      </a>
      , under the{" "}
      <Link href={licences} className={linkClass}>
        {licence} licence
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
