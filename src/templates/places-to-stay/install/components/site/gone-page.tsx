import { NotFound } from "@/library/not-found/not-found";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import type { Agency } from "../../lib/agency-type";
import type { GonePlace, Search } from "../../lib/places-type";
import { toHref } from "../../lib/search";
import { SiteFrame } from "./site-frame";

/** A house that isn't let any more, from an old link. */
export function GonePage({
  agency,
  search,
  gone: { name, near },
}: {
  agency: Agency;
  /** The nights and people of that link go along. */
  search: Search;
  gone: GonePlace;
}) {
  const { copy, phone } = agency;
  const { gone, notFound, nav } = copy;
  return (
    <SiteFrame agency={agency} current="houses">
      <NotFound
        title={gone.title.replace("{house}", () => name)}
        placesTitle={
          near.length === 0
            ? notFound.placesTitle
            : near.length === 1
              ? gone.near.one
              : gone.near.many
        }
        places={[
          ...near.map(({ slug, name, line }) => ({
            label: name,
            text: line,
            href: toHref(agency, `/places/${slug}`, search),
          })),
          { label: nav.houses, href: toHref(agency, "/", search) },
        ]}
        phoneText={notFound.phoneText}
        phone={phone}
        linkComponent={SiteLink}
      />
    </SiteFrame>
  );
}
