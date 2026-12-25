import type { NextRequest } from "next/server";
import { catalog, type Entry } from "@/registry/catalog";
import { getFontSummary } from "@/registry/font-code";
import { fonts } from "@/registry/fonts";
import { getCategories, getItemType } from "@/registry/item";
import { searchAll } from "@/registry/search-all";
import { searchTemplates } from "@/registry/search-templates";
import { getTemplateSummary } from "@/registry/template-item";
import { templates } from "@/registry/templates";
import { registryName, siteUrl } from "@/site";

function readNumber(value: string | null, fallback: number) {
  if (!value) return fallback;
  const number = Number(value);
  return Number.isInteger(number) && number >= 0 ? number : fallback;
}

function getSummary(entry: Entry) {
  return {
    name: entry.name,
    type: getItemType(entry),
    title: entry.title,
    description: entry.description,
    categories: getCategories(entry),
    meta: {
      version: entry.version,
      updated: entry.updated,
      tags: entry.tags,
      page: `${siteUrl}/r/${entry.name}.md`,
    },
  };
}

export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const limit = readNumber(params.get("limit"), 100);
  const offset = readNumber(params.get("offset"), 0);
  const types = params.get("type")?.split(",").filter(Boolean) ?? [];

  const query = params.get("q") ?? "";
  const found = searchAll(catalog, fonts, query);
  const sites = searchTemplates(templates, query);
  const templateItems = sites.templates.map(getTemplateSummary);
  const components = found.components.map(getSummary);
  const fontItems = found.fonts.map(getFontSummary);
  const parts = found.fontsFirst
    ? [...fontItems, ...components]
    : [...components, ...fontItems];
  const matches = (
    sites.templatesFirst
      ? [...templateItems, ...parts]
      : [...parts, ...templateItems]
  ).filter(({ type }) => types.length === 0 || types.includes(type));
  // A limit of 0 means no limit.
  const end = limit === 0 ? matches.length : offset + limit;

  return Response.json({
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: registryName,
    homepage: siteUrl,
    items: matches.slice(offset, end),
    pagination: {
      total: matches.length,
      offset,
      limit,
      hasMore: end < matches.length,
    },
  });
}
