"use client";

import { useRouter } from "next/navigation";
import { useTransition, type ComponentProps } from "react";
import {
  StaySearch,
  type StaySearchValue,
} from "@/library/stay-search/stay-search";
import type { Search, Wish } from "../../lib/places-type";
import { mostPeople, toHref, toQuery } from "../../lib/search";
import { searchTexts } from "../../lib/words";

/** Goes to an address. Only Magpie's preview has its own. */
export type Navigate = (
  href: string,
  options?: { scroll?: boolean },
) => void | Promise<void>;

type Props = {
  site: { base?: string; locale: string };
  /** The page that the answer is on. */
  path: string;
  search: Search;
  /** At the houses, as YYYY-MM-DD. */
  today: string;
  /** On a phone, one line that opens the fields. */
  isFolded: boolean;
  /** What that line says while nobody has picked anything. */
  pick?: string;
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
  const open = (next: Wish & Partial<Search>, options?: { scroll?: boolean }) =>
    startTransition(() =>
      (navigate ?? router.push)(toHref(site, path, next), options),
    );
  const go = ({ arrive, leave, ...party }: StaySearchValue) => {
    const wish: Wish = {
      ...party,
      ...(arrive && leave && { arrive, leave }),
    };
    open({ ...wish, area, bedrooms, sort });
  };
  return { go, open, isLoading };
}

export function SearchBar({
  site,
  path,
  search,
  today,
  isFolded,
  pick,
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
  const isNew = toQuery({ arrive, leave, adults, children, dogs }) === "";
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
      texts={{
        ...searchTexts,
        ...(pick && isNew && { noNights: pick, ofYou: () => "", change: "" }),
      }}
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
