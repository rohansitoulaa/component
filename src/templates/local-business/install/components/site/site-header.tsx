"use client";

import { HeaderSimple } from "@/library/header-simple/header-simple";
import type { Business, Look } from "../../lib/business-type";
import { getClosingTime, isOpen, type OpeningHours } from "../../lib/site";
import { SiteLink } from "./site-link";
import { useNow } from "./use-now";

export function SiteHeader({
  name,
  homeHref,
  links,
  phone,
  opening,
  hoursLabel,
  openShort,
  closedShort,
  linksAlign,
}: {
  name: string;
  homeHref: string;
  links: { label: string; href: string; current: boolean }[];
  phone: Business["phone"];
  opening: OpeningHours;
  hoursLabel: string;
  openShort: string;
  closedShort: string;
  linksAlign: Look["linksAlign"];
}) {
  const now = useNow();
  const open = openShort.replace(
    "{time}",
    now ? getClosingTime(opening, now) : "",
  );
  const label = !now ? hoursLabel : isOpen(opening, now) ? open : closedShort;

  return (
    <HeaderSimple
      logo={name}
      homeHref={homeHref}
      links={links}
      linksAlign={linksAlign}
      phone={phone}
      linkComponent={SiteLink}
      // On a phone it scrolls away, and the call bar takes over.
      className="max-lg:relative"
      hoursLabel={
        // As wide as the longest of the three, so nothing moves.
        <span className="grid lg:justify-items-end">
          {[hoursLabel, open, closedShort].map((text) => (
            <span
              key={text}
              aria-hidden={text !== label}
              className={
                text === label
                  ? "col-start-1 row-start-1"
                  : "invisible col-start-1 row-start-1"
              }
            >
              {text}
            </span>
          ))}
        </span>
      }
    />
  );
}
