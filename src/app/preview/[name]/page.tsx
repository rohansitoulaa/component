import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findEntry } from "@/registry/catalog";
import { readSearch } from "@/registry/preview";
import { PreviewFrame } from "./preview-frame";

export async function generateMetadata({
  params,
}: PageProps<"/preview/[name]">): Promise<Metadata> {
  const entry = findEntry((await params).name);
  return { title: entry?.title, robots: { index: false } };
}

/**
 * A section alone on a page, for the frame in the gallery and for full screen.
 * It is made on request, so the settings in the address are in the first HTML.
 */
export default async function PreviewPage({
  params,
  searchParams,
}: PageProps<"/preview/[name]">) {
  const entry = findEntry((await params).name);
  if (entry?.preview !== "page") notFound();

  const { name, options = {} } = entry;
  const state = readSearch(options, await searchParams);

  return (
    <>
      {state.mode && (
        // Before the first paint, like the saved mode in the root layout.
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.dataset.mode="${state.mode}"`,
          }}
        />
      )}
      <PreviewFrame name={name} options={options} initial={state} />
    </>
  );
}
