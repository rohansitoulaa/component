import { SiteLink } from "@/templates/shared/components/site/site-link";
import { to } from "@/templates/shared/lib/site";
import type { Agency } from "../../lib/agency-type";
import { labels } from "../../lib/words";
import type { MenuLink } from "./site-header";

const link =
  "inline-flex min-h-11 items-center rounded-sm decoration-1 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:min-h-9";

/** Who runs it, where to write, and the end of the road. */
export function SiteFooter({
  agency,
  links,
}: {
  agency: Agency;
  links: MenuLink[];
}) {
  const { phone, email, address, legal, copy, privacyHref } = agency;
  const { join, imprint, privacy } = copy.footer;
  const small = [
    { label: imprint, href: "/imprint" },
    ...(privacyHref ? [{ label: privacy, href: privacyHref }] : []),
  ];
  return (
    <footer className="border-t-4 border-primary px-4 pt-8 pb-6 md:px-8 md:pt-10 xl:px-20">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-x-16 gap-y-6 md:flex-row md:justify-between">
          <p className="max-w-[24ch] text-xl leading-snug font-semibold text-pretty">
            {join}
          </p>
          <nav aria-label={labels.footer}>
            <ul className="flex flex-wrap gap-x-6 md:justify-end">
              {[
                ...links,
                ...(phone ? [phone] : []),
                ...(email ? [{ label: email, href: `mailto:${email}` }] : []),
              ].map(({ label, href }) => (
                <li key={href}>
                  <SiteLink href={href} className={link}>
                    {label}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 text-sm text-muted-foreground">
          <p className="text-pretty">
            {[
              legal.company,
              address?.street,
              address && `${address.postalCode} ${address.town}`.trim(),
            ]
              .filter(Boolean)
              .join(", ")}
          </p>
          <ul className="flex gap-x-6">
            {small.map(({ label, href }) => (
              <li key={href}>
                <SiteLink
                  href={href.startsWith("/") ? to(agency, href) : href}
                  className={link}
                >
                  {label}
                </SiteLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
