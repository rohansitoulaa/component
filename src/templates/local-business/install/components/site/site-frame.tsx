import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { FooterWordmark } from "@/library/footer-wordmark/footer-wordmark";
import type { Business, Service } from "../../lib/business-type";
import { ThumbBar } from "@/templates/shared/components/site/thumb-bar";
import { to } from "@/templates/shared/lib/site";
import { getSecond } from "../../lib/request-href";
import { SiteHeader } from "./site-header";
import { SkipLink } from "@/templates/shared/components/site/skip-link";
import { SiteLink } from "@/templates/shared/components/site/site-link";

type Page = "services" | "about" | "contact";

/** What is round every page: header, footer and the number at the thumb. */
export function SiteFrame({
  business,
  current,
  service,
  children,
}: {
  business: Business;
  /** The page it is, when it is one of those in the header. */
  current?: Page;
  /** What the page is about, so a photo sent from it says so. */
  service?: Service;
  children: ReactNode;
}) {
  const { name, phone, email, address, license, copy, look } = business;
  const second = getSecond(business, service);
  const pages: Page[] = ["services", "about", "contact"];
  const links = pages.map((page) => ({
    label: copy.nav[page],
    href: to(business, `/${page}`),
    current: page === current,
  }));

  return (
    <>
      <SkipLink />
      <SiteHeader business={business} links={links} />
      <main id="content" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <FooterWordmark
        name={business.shortName}
        fullName={name}
        line={look.footerLine}
        // The large word is a heading for the eyes, so it has their font.
        className={cn(
          "[&_[aria-hidden]]:[font-family:var(--font-heading-site,var(--font-text))]",
          look.footerTone === "tinted" && "bg-accent",
        )}
        tone={look.footerTone === "dark" ? "dark" : "plain"}
        legal={[copy.footerLine, license].filter(Boolean).join(" ")}
        details={[
          { label: phone.label, href: phone.href },
          { label: email, href: `mailto:${email}` },
          { label: `${address.place}, ${address.street}, ${address.town}` },
        ]}
        links={links.map(({ label, href }) => ({ label, href }))}
        linkComponent={SiteLink}
      />
      <ThumbBar
        call={{ label: copy.callShort, href: phone.href }}
        action={
          current && second.href.startsWith(to(business, `/${current}`))
            ? undefined
            : second
        }
      />
    </>
  );
}
