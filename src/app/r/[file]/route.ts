import { catalog, findEntry } from "@/registry/catalog";
import { getFontItem, getFontMarkdown } from "@/registry/font-code";
import { findFont, fonts } from "@/registry/fonts";
import { getMarkdown, getRegistryItem } from "@/registry/item";

export const dynamic = "force-static";
export const dynamicParams = false;

const headers = { "Content-Type": "text/markdown; charset=utf-8" };

/** `button.json` for the shadcn installer, `button.md` for agents to read. */
export function generateStaticParams() {
  const names = [
    ...catalog.map(({ name }) => name),
    ...fonts.map(({ name }) => `font-${name}`),
  ];
  return names.flatMap((name) => [
    { file: `${name}.json` },
    { file: `${name}.md` },
  ]);
}

export async function GET(_: Request, { params }: RouteContext<"/r/[file]">) {
  const { file } = await params;
  const [name, extension] = file.split(".");
  const entry = findEntry(name);
  const font = name.startsWith("font-")
    ? findFont(name.slice("font-".length))
    : undefined;

  if (entry && extension === "json") {
    return Response.json(await getRegistryItem(entry));
  }
  if (entry && extension === "md") {
    return new Response(await getMarkdown(entry), { headers });
  }
  if (font && extension === "json") return Response.json(getFontItem(font));
  if (font && extension === "md") {
    return new Response(getFontMarkdown(font, findFont), { headers });
  }
  return new Response("Not found", { status: 404 });
}
