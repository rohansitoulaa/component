import type { NextRequest } from "next/server";
import { searchIcons } from "@/icons/data";
import { getFacets, getSummary } from "@/icons/item";
import { badRequest, untilDeploy } from "@/icons/request";

const longestQuery = 200;
const defaultLimit = 50;
const mostResults = 100;
const known = ["q", "category", "library", "style", "limit", "offset"];

/**
 * Finds animated icons for agents, a page at a time. Every answer lists the
 * categories, libraries and styles there are, so the next question can be
 * narrower.
 */
export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const problems: { field: string; message: string }[] = [];
  const facets = getFacets();

  function refuse(field: string, message: string) {
    problems.push({ field, message });
  }
  function readNumber(
    field: string,
    fallback: number,
    min: number,
    max: number,
  ) {
    const text = params.get(field);
    if (!text) return fallback;
    const number = /^\d{1,9}$/.test(text) ? Number(text) : NaN;
    if (number >= min && number <= max) return number;
    const range = Number.isFinite(max)
      ? `from ${min} to ${max}`
      : `from ${min}`;
    refuse(field, `${field} must be a whole number ${range}.`);
    return fallback;
  }
  function readChoice(
    field: string,
    choices: readonly { id: string; name?: string }[],
  ) {
    const text = params.get(field);
    if (!text) return undefined;
    const choice = choices.find(({ id, name }) => id === text || name === text);
    const ids = choices.map(({ id }) => id).join(", ");
    if (!choice) refuse(field, `${field} must be one of: ${ids}.`);
    return choice;
  }

  for (const field of new Set(params.keys())) {
    if (!known.includes(field)) {
      refuse(field, `Unknown parameter. Known ones: ${known.join(", ")}.`);
    }
  }
  const query = params.get("q") ?? "";
  if (query.length > longestQuery) {
    refuse("q", `q must be at most ${longestQuery} characters.`);
  }
  const category = readChoice("category", facets.categories)?.name;
  const library = readChoice("library", facets.libraries)?.id;
  const style = readChoice("style", facets.styles)?.id;
  const limit = readNumber("limit", defaultLimit, 1, mostResults);
  const offset = readNumber("offset", 0, 0, Infinity);
  if (problems.length > 0) return badRequest(problems);

  const matches = searchIcons()(query).filter(
    (entry) =>
      (!category || entry.category === category) &&
      (!library || entry.library === library) &&
      (!style || entry.style === style),
  );
  return Response.json(
    {
      items: matches.slice(offset, offset + limit).map(getSummary),
      pagination: {
        total: matches.length,
        offset,
        limit,
        hasMore: offset + limit < matches.length,
      },
      ...facets,
    },
    { headers: untilDeploy },
  );
}
