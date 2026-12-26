import type { ReactNode } from "react";
import { FooterColumns } from "@/library/footer-columns/footer-columns";
import { HeaderSimple } from "@/library/header-simple/header-simple";
import { HoursLine } from "@/templates/shared/components/site/hours-line";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SkipLink } from "@/templates/shared/components/site/skip-link";
import { ThumbBar } from "@/templates/shared/components/site/thumb-bar";
import { getClock, to } from "@/templates/shared/lib/site";
import type { Agency } from "../../lib/agency-type";

const paths = { houses: "/", valley: "/valley", keys: "/keys" } as const;
export type MenuPage = keyof typeof paths;

/** What is round every page. */
export function SiteFrame({
  agency,
  current,
  hasBar = false,
  children,
}: {
  agency: Agency;
  /** The page it is, when it is one of those in the menu. */
  current?: MenuPage;
  /** Two buttons at the thumb, for a page without its own. */
  hasBar?: boolean;
  children: ReactNode;
}) {
  const { name, phone, email, hoursLabel, answers, copy } = agency;
  const links = (Object.keys(paths) as MenuPage[]).map((page) => ({
    label: copy.nav[page],
    href: to(agency, paths[page]),
    current: page === current,
  }));

  return (
    <>
      <SkipLink />
      <HeaderSimple
        logo={name}
        homeHref={to(agency, "/")}
        links={links}
        phone={phone}
        linksAlign="end"
        sticky={false}
        hoursLabel={
          <HoursLine
            clock={getClock(agency)}
            hoursLabel={hoursLabel}
            answers={answers}
            isTight
            className="lg:justify-items-end"
          />
        }
        linkComponent={SiteLink}
      />
      <main id="content" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <FooterColumns
        logo={name}
        homeHref={to(agency, "/")}
        address={copy.footer.join}
        groups={[
          { title: copy.footer.road, links },
          {
            title: copy.footer.ask,
            links: [phone, { label: email, href: `mailto:${email}` }],
          },
        ]}
        linkComponent={SiteLink}
      />
      {hasBar && (
        <ThumbBar
          call={{ label: copy.ring, href: phone.href }}
          action={{ label: copy.nav.houses, href: to(agency, "/") }}
        />
      )}
    </>
  );
}
