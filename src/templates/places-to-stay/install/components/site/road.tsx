"use client";

import type { ComponentProps } from "react";
import { RoadList } from "@/library/road-list/road-list";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SearchBar, useSearch, type NightsBar } from "./search-bar";

/** The search and its answer. The rows are dimmed until the next ones come. */
export function Road({
  list,
  navigate,
  ...bar
}: ComponentProps<typeof NightsBar> & {
  list: ComponentProps<typeof RoadList>;
}) {
  const { go, isLoading } = useSearch({ ...bar, navigate });
  return (
    <>
      <div className="px-4 pt-3 md:px-8 md:pt-4 xl:px-20">
        <div className="mx-auto max-w-7xl">
          <SearchBar {...bar} isLoading={isLoading} onSearch={go} />
        </div>
      </div>
      <RoadList
        {...list}
        loading={isLoading}
        className="pt-6 md:pt-8 xl:pt-8"
        linkComponent={SiteLink}
      />
    </>
  );
}
