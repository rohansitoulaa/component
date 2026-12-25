import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findEntry } from "@/registry/catalog";
import { readSearch, type PreviewState } from "@/registry/preview";
import { PreviewFrame } from "./preview-frame";

export async function generateMetadata({
  params,
}: PageProps<"/preview/[name]">): Promise<Metadata> {
  const entry = findEntry((await params).name);
  return { title: entry?.title, robots: { index: false } };
}

/** Before the first paint, like the saved mode in the root layout. */
function getFirstScript(mode: PreviewState["mode"]) {
  return `(()=>{const r=document.documentElement;if(parent!==window)r.dataset.framed="";${
    mode ? `r.dataset.mode="${mode}"` : ""
  }})()`;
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
      <script
        dangerouslySetInnerHTML={{ __html: getFirstScript(state.mode) }}
      />
      <PreviewFrame
        name={name}
        options={options}
        initial={state}
        fillsScreen={entry.height === "screen"}
      />
    </>
  );
}
