import type { NextRequest } from "next/server";
import { catalog } from "@/registry/catalog";
import { getCategories, getItemType } from "@/registry/item";
import { search } from "@/registry/search";
import { registryName, siteUrl } from "@/site";

function readNumber(value: string | null, fallback: number) {
  if (!value) return fallback;
  const number = Number(value);
  return Number.isInteger(number) && number >= 0 ? number : fallback;
}

export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const limit = readNumber(params.get("limit"), 100);
  const offset = readNumber(params.get("offset"), 0);
  const types = params.get("type")?.split(",").filter(Boolean) ?? [];

  const matches = search(catalog, params.get("q") ?? "").filter(
    (entry) => types.length === 0 || types.includes(getItemType(entry)),
  );
  // A limit of 0 means no limit.
  const end = limit === 0 ? matches.length : offset + limit;

  return Response.json({
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: registryName,
    homepage: siteUrl,
    items: matches.slice(offset, end).map((entry) => ({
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
    })),
    pagination: {
      total: matches.length,
      offset,
      limit,
      hasMore: end < matches.length,
    },
  });
}
