import type { ReactNode } from "react";
import { SkipLink } from "@/templates/shared/components/site/skip-link";
import { ThumbBar } from "@/templates/shared/components/site/thumb-bar";
import { to } from "@/templates/shared/lib/site";
import type { Agency } from "../../lib/agency-type";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

const paths = { houses: "/", valley: "/valley", keys: "/keys" } as const;
export type MenuPage = keyof typeof paths;

/** What is round every page. */
export function SiteFrame({
  agency,
  current,
  hasBar = false,
  bar,
  children,
}: {
  agency: Agency;
  /** The page it is, when it is one of those in the menu. */
  current?: MenuPage;
  /** Two buttons at the thumb, for a page without its own. */
  hasBar?: boolean;
  /** Its own bar. It comes after the footer, so there is room below the last
      line of the page. */
  bar?: ReactNode;
  children: ReactNode;
}) {
  const { phone, copy } = agency;
  const links = (Object.keys(paths) as MenuPage[]).map((page) => ({
    label: copy.nav[page],
    href: to(agency, paths[page]),
    current: page === current,
  }));

  return (
    <>
      <SkipLink />
      <SiteHeader agency={agency} links={links} />
      <main id="content" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter agency={agency} links={links} />
      {bar}
      {hasBar && (
        // What gets the focus scrolls to above the bar and not under it.
        <div className="max-lg:[html:has(&)]:scroll-pb-24">
          <ThumbBar
            call={{ label: copy.ring, href: phone.href }}
            action={{ label: copy.nav.houses, href: to(agency, "/") }}
          />
        </div>
      )}
    </>
  );
}
