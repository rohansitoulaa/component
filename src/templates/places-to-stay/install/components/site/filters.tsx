"use client";

import { FilterBar } from "@/library/filter-bar/filter-bar";
import type { Copy } from "../../lib/agency-type";
import type { Search, Wish } from "../../lib/places-type";
import { toHref } from "../../lib/search";
import { fill } from "../../lib/words";

const formId = "filters";

/** The road and the bedrooms. Nights, people and dogs are in the search. */
export function Filters({
  site,
  path,
  search,
  areas,
  hasBedrooms,
  found,
  words,
  onChange,
}: {
  site: { base?: string };
  path: string;
  search: Search;
  /** With one alone there is nothing to choose. */
  areas: string[];
  hasBedrooms: boolean;
  /** How many fit now. */
  found: number;
  words: Copy["filters"];
  onChange: (search: Wish & Partial<Search>) => void;
}) {
  const {
    area = "",
    bedrooms,
    arrive,
    leave,
    adults,
    children,
    dogs,
    sort,
  } = search;
  /** What was searched, without the filters and the page. */
  const rest = {
    ...{ adults, children, dogs },
    ...(arrive && leave && { arrive, leave }),
    ...(sort && { sort }),
  };
  return (
    <>
      <FilterBar
        id={formId}
        aria-label={words.open}
        action={toHref(site, path)}
        filters={[
          ...(areas.length > 1
            ? [
                {
                  name: "area",
                  label: words.area,
                  value: area,
                  anyLabel: words.any,
                  options: areas.map((name) => ({ value: name, label: name })),
                },
              ]
            : []),
          ...(hasBedrooms
            ? [
                {
                  name: "bedrooms",
                  label: words.bedrooms,
                  value: bedrooms ? String(bedrooms) : "",
                  anyLabel: words.any,
                  options: [2, 3, 4, 5].map((count) => ({
                    value: String(count),
                    label: fill(words.atLeast, { count }),
                  })),
                },
              ]
            : []),
        ]}
        onChange={(values) =>
          onChange({
            ...rest,
            area: values.area || undefined,
            bedrooms: Number(values.bedrooms) || undefined,
          })
        }
        clearHref={toHref(site, path, rest)}
        clearLabel={words.clear}
        filterLabel={words.open}
        getChosenLabel={(count) => fill(words.chosen, { count: `${count}` })}
        showLabel={words.show}
        resultLabel={fill(found === 1 ? words.result.one : words.result.many, {
          count: `${found}`,
        })}
        className="px-0 pb-0 md:px-0"
      />
      {/* What was searched has to survive a filter without scripts. */}
      {Object.entries(rest).map(([name, value]) => (
        <input
          key={name}
          type="hidden"
          form={formId}
          name={name}
          value={value}
        />
      ))}
    </>
  );
}
