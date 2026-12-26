"use client";

import { useRouter } from "next/navigation";
import { useTransition, type ComponentProps } from "react";
import {
  StaySearch,
  type StaySearchValue,
} from "@/library/stay-search/stay-search";
import type { Search, Wish } from "../../lib/places-type";
import { mostPeople, toHref } from "../../lib/search";

/** Goes to an address. Only Magpie's preview has its own. */
export type Navigate = (href: string) => void;

type Props = {
  site: { base?: string; locale: string };
  /** The page that the answer is on. */
  path: string;
  search: Search;
  /** At the houses, as YYYY-MM-DD. */
  today: string;
  /** On a phone, one line that opens the fields. */
  isFolded: boolean;
  navigate?: Navigate;
} & Pick<
  ComponentProps<typeof StaySearch>,
  "error" | "submitLabel" | "className"
>;

/** Asks for a page with other nights, and says while it is on its way. */
export function useSearch({
  site,
  path,
  search: { area, bedrooms, sort },
  navigate,
}: Pick<Props, "site" | "path" | "search" | "navigate">) {
  const router = useRouter();
  const [isLoading, startTransition] = useTransition();
  const go = ({ arrive, leave, ...party }: StaySearchValue) => {
    const wish: Wish = {
      ...party,
      ...(arrive && leave && { arrive, leave }),
    };
    const href = toHref(site, path, { ...wish, area, bedrooms, sort });
    startTransition(() => (navigate ?? router.push)(href));
  };
  return { go, isLoading };
}

export function SearchBar({
  site,
  path,
  search,
  today,
  isFolded,
  isLoading,
  onSearch,
  error,
  submitLabel,
  className,
}: Omit<Props, "navigate"> & {
  isLoading: boolean;
  onSearch: (value: StaySearchValue) => void;
}) {
  const { arrive, leave, adults, children, dogs } = search;
  const { area, bedrooms, sort } = search;
  return (
    <StaySearch
      action={toHref(site, path)}
      value={{ arrive, leave, adults, children, dogs }}
      onSearch={onSearch}
      loading={isLoading}
      folded={isFolded}
      error={error}
      maxPeople={mostPeople}
      minDate={today}
      locale={site.locale}
      submitLabel={submitLabel}
      className={className}
    >
      {Object.entries({ area, bedrooms, sort }).map(
        ([name, value]) =>
          value !== undefined && (
            <input key={name} type="hidden" name={name} value={value} />
          ),
      )}
    </StaySearch>
  );
}

/** The search on its own, on the page of a house. */
export function NightsBar({ navigate, ...props }: Props) {
  const { go, isLoading } = useSearch({ ...props, navigate });
  return <SearchBar {...props} isLoading={isLoading} onSearch={go} />;
}
