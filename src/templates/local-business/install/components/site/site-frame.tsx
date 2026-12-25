import type { ReactNode } from "react";
import { CallBar } from "@/library/call-bar/call-bar";
import { FooterWordmark } from "@/library/footer-wordmark/footer-wordmark";
import type { Business } from "../../lib/business-type";
import { to } from "../../lib/site";
import { SiteHeader } from "./site-header";
import { SiteLink } from "./site-link";

type Page = "services" | "about" | "contact";

/** What is round every page: header, footer and the number at the thumb. */
export function SiteFrame({
  business,
  current,
  callAfter,
  children,
}: {
  business: Business;
  /** The page it is, when it is one of those in the header. */
  current?: Page;
  /** How far a phone scrolls before the call bar shows, in pixels. */
  callAfter?: number;
  children: ReactNode;
}) {
  const { name, phone, email, address, answers, license, copy, look } =
    business;
  const { hours, timeZone, locale, hoursLabel } = business;
  const pages: Page[] = ["services", "about", "contact"];
  const links = pages.map((page) => ({
    label: copy.nav[page],
    href: to(business, `/${page}`),
    current: page === current,
  }));

  return (
    <>
      <a
        href="#content"
        className="sr-only rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground outline-offset-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-3 focus-visible:outline-2 focus-visible:outline-ring"
      >
        Skip to the content
      </a>
      <SiteHeader
        name={name}
        homeHref={to(business, "/")}
        links={links}
        phone={phone}
        opening={{ hours, timeZone, locale }}
        hoursLabel={hoursLabel}
        openShort={answers.openShort}
        closedShort={answers.closedShort}
        linksAlign={look.linksAlign}
      />
      <main id="content" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <FooterWordmark
        name={business.shortName}
        fullName={name}
        line={look.footerLine}
        tone={look.footerTone}
        legal={[copy.footerLine, license].filter(Boolean).join(" ")}
        details={[
          { label: phone.label, href: phone.href },
          { label: email, href: `mailto:${email}` },
          { label: `${address.place}, ${address.street}, ${address.town}` },
        ]}
        links={links.map(({ label, href }) => ({ label, href }))}
        linkComponent={SiteLink}
      />
      <CallBar
        call={{ label: copy.callShort, href: phone.href }}
        action={
          current === "contact"
            ? undefined
            : { label: copy.sendPhoto, href: to(business, "/contact") }
        }
        after={callAfter}
        linkComponent={SiteLink}
      />
    </>
  );
}
