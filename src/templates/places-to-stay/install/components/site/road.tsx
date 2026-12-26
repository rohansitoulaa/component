"use client";

import type { ComponentProps } from "react";
import { RoadList } from "@/library/road-list/road-list";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { labels } from "../../lib/words";
import { Filters } from "./filters";
import { SearchBar, useSearch, type NightsBar } from "./search-bar";

/** The search and its answer. The rows are dimmed until the next ones come. */
export function Road({
  lists,
  filters,
  navigate,
  ...bar
}: ComponentProps<typeof NightsBar> & {
  /** One, or one for each road with a title of its own under the first. */
  lists: ComponentProps<typeof RoadList>[];
  filters?: Pick<
    ComponentProps<typeof Filters>,
    "areas" | "hasBedrooms" | "found" | "words"
  >;
}) {
  const { go, open, isLoading } = useSearch({ ...bar, navigate });
  const { site, path, search } = bar;
  return (
    <>
      <div className="px-4 pt-3 md:px-8 md:pt-4 xl:px-20">
        <div className="mx-auto max-w-7xl">
          <SearchBar {...bar} isLoading={isLoading} onSearch={go} />
          {filters && (
            <Filters
              {...filters}
              site={site}
              path={path}
              search={search}
              onChange={(next) => open(next, { scroll: false })}
            />
          )}
        </div>
      </div>
      {lists.map((list, index) => (
        <RoadList
          key={index}
          {...list}
          // One without rows is only a title.
          loading={list.loading || (isLoading && list.items.length > 0)}
          className={
            index < lists.length - 1
              ? "pt-6 pb-0 md:pt-8 md:pb-0 xl:pt-8 xl:pb-0"
              : "pt-6 md:pt-8 xl:pt-8"
          }
          unit={labels.minutes}
          getAtText={labels.sayMinutesUp}
          linkComponent={SiteLink}
        />
      ))}
    </>
  );
}
