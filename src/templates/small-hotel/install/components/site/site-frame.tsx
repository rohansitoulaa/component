import type { ReactNode } from "react";
import { FooterNewsletter } from "@/library/footer-newsletter/footer-newsletter";
import { FooterSimple } from "@/library/footer-simple/footer-simple";
import { HeaderFullscreen } from "@/library/header-fullscreen/header-fullscreen";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import { SkipLink } from "@/templates/shared/components/site/skip-link";
import { ThumbBar } from "@/templates/shared/components/site/thumb-bar";
import { getClock, to } from "@/templates/shared/lib/site";
import type { Review } from "@/templates/shared/lib/site-type";
import { getBookHref } from "../../lib/booking";
import type { Hotel, Tides } from "../../lib/hotel-type";
import { getKitchenWords } from "../../lib/pages";
import { getLowWaters, getNearTides, getTides } from "../../lib/tides";
import { WaterLine } from "./water";

/** Only for Magpie's preview, which is a production build too. */
export type Demo = {
  reviews?: Review[];
  tides?: Tides;
  /** The letter in the footer, without a service behind it. */
  onSubscribe?: () => Promise<void>;
};

type Page = "rooms" | "kitchen" | "gettingHere" | "book";

const paths: Record<Page, `/${string}`> = {
  rooms: "/rooms",
  kitchen: "/kitchen",
  gettingHere: "/getting-here",
  book: "/book",
};

/** What rings or books. While one is on the screen, a phone needs no bar. */
const others = [
  "header a[href^='tel:']",
  "main a[href^='tel:']",
  "header a[href*='/book']",
  "main a[href*='/book']",
].join(", ");

/** What is round every page: header, footer and two buttons at the thumb. */
export function SiteFrame({
  hotel,
  current,
  overPhoto = false,
  demo,
  children,
}: {
  hotel: Hotel;
  /** The page it is, when it is one of those in the menu. */
  current?: Page;
  /** The page starts with a dark photo, and the header lies on it. */
  overPhoto?: boolean;
  demo?: Demo;
  children: ReactNode;
}) {
  const { name, phone, email, address, answers, photos, look, copy } = hotel;
  const tides = demo?.tides ?? getTides(hotel);
  const links = (Object.keys(paths) as Page[]).map((page) => ({
    label: page === "kitchen" ? getKitchenWords(hotel).name : copy.nav[page],
    href: to(hotel, paths[page]),
    current: page === current,
  }));
  const menuPhoto = (
    <SitePhoto
      photo={{ ...photos.menu, alt: "" }}
      sizes="(min-width: 1024px) 50vw, 1px"
    />
  );
  const footer = {
    links: links.map(({ label, href }) => ({ label, href })),
    linkComponent: SiteLink,
  };

  return (
    <>
      <SkipLink />
      <HeaderFullscreen
        logo={name}
        homeHref={to(hotel, "/")}
        links={links.map((link) => ({ ...link, image: menuPhoto }))}
        action={{ label: copy.nav.book, href: getBookHref(hotel) }}
        footnote={
          <WaterLine
            clock={getClock(hotel)}
            tides={getNearTides(tides, hotel)}
            text={copy.tides.today}
            fallback={answers.always}
          />
        }
        tone={look.menuTone}
        barTone={overPhoto ? "dark" : "light"}
        // Without a photo it stands on the page, in the mode of the page.
        className={
          overPhoto
            ? undefined
            : "relative bg-background [color-scheme:inherit]"
        }
        linkComponent={SiteLink}
      />
      <main id="content" tabIndex={-1} className="outline-none">
        {children}
      </main>
      {copy.letter &&
      (demo?.onSubscribe ||
        (look.footer === "letter" && process.env.NEWSLETTER_URL)) ? (
        <FooterNewsletter
          {...footer}
          tone="muted"
          title={copy.letter.title}
          letter={copy.letter.text}
          letterDate={copy.letter.date}
          letterFrom={name}
          letterFacts={getLetterFacts(copy.letter, tides)}
          letterSign={copy.letter.sign}
          subscribeLabel={copy.letter.send}
          sentText={copy.letter.sent}
          onSubscribe={demo?.onSubscribe}
          action={demo ? undefined : "/letter/send"}
          address={
            <>
              {address.place}, {address.town}
              <br />
              <a href={phone.href}>{phone.label}</a>
              <br />
              <a href={`mailto:${email}`}>{email}</a>
            </>
          }
        />
      ) : (
        <FooterSimple
          {...footer}
          border
          logo={name}
          homeHref={to(hotel, "/")}
          line={`${address.place}, ${address.town}`}
        />
      )}
      {current !== "book" && (
        <ThumbBar
          call={{ label: copy.ring, href: phone.href }}
          action={{ label: copy.pickNights, href: getBookHref(hotel) }}
          others={others}
        />
      )}
    </>
  );
}

/** The low water of the days in the letter, as far as the table has them. */
function getLetterFacts(
  { days = [], lowWater }: NonNullable<Hotel["copy"]["letter"]>,
  tides?: Tides,
) {
  const lows = tides ? getLowWaters(tides) : {};
  const items = days.flatMap(({ day, label }) =>
    lows[day] ? { label, value: lows[day] } : [],
  );
  return items.length > 0 ? { label: lowWater, items } : undefined;
}
