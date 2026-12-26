import { cn } from "@/lib/utils";
import { HoursLine } from "@/templates/shared/components/site/hours-line";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { getClock, to } from "@/templates/shared/lib/site";
import type { Agency } from "../../lib/agency-type";
import { labels } from "../../lib/words";
import { ButtonLink } from "./button-link";

export type MenuLink = { label: string; href: string; current: boolean };

/** The road starts here. The pages are its stops, and the one you are at is
    filled in, as on the timetable of a bus. */
export function SiteHeader({
  agency,
  links,
}: {
  agency: Agency;
  links: MenuLink[];
}) {
  const { name, phone, hoursLabel, answers, copy } = agency;
  return (
    <header className="overflow-x-clip px-4 pt-2 md:px-8 md:pt-4 xl:px-20">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 md:flex-nowrap md:gap-x-10">
        <SiteLink
          href={to(agency, "/")}
          className={cn(
            "inline-flex min-h-11 min-w-0 items-center rounded-md text-2xl leading-tight font-semibold tracking-[-0.02em] wrap-anywhere focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring max-md:flex-1 md:mb-4",
            // So that a long one stays in one line beside the button.
            name.length > 14 && "max-md:text-lg",
          )}
        >
          {name}
        </SiteLink>
        <nav
          aria-label={labels.menu}
          className="order-last w-full md:order-none md:ms-auto md:w-auto md:self-end"
        >
          <ul className="relative flex justify-between gap-x-3 before:absolute before:-inset-x-[100vw] before:bottom-2 before:h-1 before:bg-primary md:gap-x-10 forced-colors:before:bg-[CanvasText]">
            {links.map(({ label, href, current }) => (
              <li key={href} className="relative flex min-w-0">
                <SiteLink
                  href={href}
                  aria-current={current ? "page" : undefined}
                  className="group flex min-h-13 min-w-0 flex-col items-center justify-end gap-1.5 rounded-md text-center text-base leading-tight decoration-1 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current]:font-semibold md:min-h-16"
                >
                  {label}
                  <span
                    aria-hidden
                    className="size-5 shrink-0 rounded-full border-4 border-primary bg-background transition-colors duration-150 ease-(--ease) group-hover:bg-primary group-aria-[current]:bg-primary forced-colors:border-[CanvasText] forced-colors:group-aria-[current]:bg-[CanvasText]"
                  />
                </SiteLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex shrink-0 items-center gap-4 md:pb-4">
          <HoursLine
            clock={getClock(agency)}
            hoursLabel={hoursLabel}
            answers={answers}
            isTight
            className="text-sm text-muted-foreground max-lg:hidden"
          />
          {phone ? (
            <ButtonLink href={phone.href} className="min-h-11">
              <span className="md:hidden">{copy.ring}</span>
              <span className="max-md:hidden">{phone.label}</span>
            </ButtonLink>
          ) : (
            <ButtonLink href={to(agency, "/ask")} className="min-h-11">
              {copy.keep.askNow}
            </ButtonLink>
          )}
        </div>
      </div>
    </header>
  );
}
