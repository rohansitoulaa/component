import { catalog, findEntry } from "@/registry/catalog";
import { getFontItem, getFontMarkdown } from "@/registry/font-code";
import { findFont, fonts } from "@/registry/fonts";
import { getMarkdown, getRegistryItem } from "@/registry/item";
import { getTemplateItem, getTemplateMarkdown } from "@/registry/template-item";
import { findTemplate, templates } from "@/registry/templates";
import { getThemeItem, getThemes } from "@/registry/tokens";

export const dynamic = "force-static";
export const dynamicParams = false;

const headers = { "Content-Type": "text/markdown; charset=utf-8" };

/** `button.json` for the shadcn installer, `button.md` for agents to read. */
export async function generateStaticParams() {
  const names = [
    ...catalog.map(({ name }) => name),
    ...templates.map(({ name }) => name),
    ...fonts.map(({ name }) => `font-${name}`),
  ];
  const themes = await getThemes();
  return [
    ...names.flatMap((name) => [
      { file: `${name}.json` },
      { file: `${name}.md` },
    ]),
    ...themes.map((name) => ({ file: `theme-${name}.json` })),
  ];
}

export async function GET(_: Request, { params }: RouteContext<"/r/[file]">) {
  const { file } = await params;
  const [name, extension] = file.split(".");
  const entry = findEntry(name);
  const template = findTemplate(name);
  const font = name.startsWith("font-")
    ? findFont(name.slice("font-".length))
    : undefined;

  if (entry && extension === "json") {
    return Response.json(await getRegistryItem(entry));
  }
  if (entry && extension === "md") {
    return new Response(await getMarkdown(entry), { headers });
  }
  if (template && extension === "json") {
    return Response.json(await getTemplateItem(template));
  }
  if (template && extension === "md") {
    return new Response(await getTemplateMarkdown(template), { headers });
  }
  if (font && extension === "json") return Response.json(getFontItem(font));
  if (font && extension === "md") {
    return new Response(getFontMarkdown(font, findFont), { headers });
  }
  if (name.startsWith("theme-") && extension === "json") {
    return Response.json(await getThemeItem(name.slice("theme-".length)));
  }
  return new Response("Not found", { status: 404 });
}
