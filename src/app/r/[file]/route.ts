import { catalog, findEntry } from "@/registry/catalog";
import { getMarkdown, getRegistryItem } from "@/registry/item";

export const dynamic = "force-static";
export const dynamicParams = false;

/** `button.json` for the shadcn installer, `button.md` for agents to read. */
export function generateStaticParams() {
  return catalog.flatMap(({ name }) => [
    { file: `${name}.json` },
    { file: `${name}.md` },
  ]);
}

export async function GET(_: Request, { params }: RouteContext<"/r/[file]">) {
  const { file } = await params;
  const [name, extension] = file.split(".");
  const entry = findEntry(name);

  if (entry && extension === "json") {
    return Response.json(await getRegistryItem(entry));
  }
  if (entry && extension === "md") {
    return new Response(await getMarkdown(entry), {
      headers: { "Content-Type": "text/markdown; charset=utf-8" },
    });
  }
  return new Response("Not found", { status: 404 });
}
