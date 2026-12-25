import { Fragment, type ReactNode } from "react";
import { BentoGrid } from "@/library/bento-grid/bento-grid";
import { HeroPhoto } from "@/library/hero-photo/hero-photo";
import { TeamGrid } from "@/library/team-grid/team-grid";
import { Testimonials } from "@/library/testimonials/testimonials";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import { getClock, getReviews, to } from "@/templates/shared/lib/site";
import { getBookHref } from "../../lib/booking";
import type { Hotel, Look } from "../../lib/hotel-type";
import { hasPage } from "../../lib/rooms";
import { getNearTides, getTides } from "../../lib/tides";
import { DeskStrip } from "./desk-strip";
import { NightsBar } from "./nights-bar";
import { RoomWindows } from "./room-windows";
import { SiteFrame, type Demo } from "./site-frame";
import { WaterTile } from "./water";

export function HomePage({ hotel, demo }: { hotel: Hotel; demo?: Demo }) {
  const { rooms, homeRooms, booking, around, people, photos, look, copy } =
    hotel;
  const clock = getClock(hotel);
  const reviews = demo?.reviews ?? getReviews(hotel);
  const tides = getNearTides(demo?.tides ?? getTides(hotel), hotel);
  const takesNights = booking.kind === "engine" && !!booking.withNights;

  const parts: Record<Look["homeOrder"][number], ReactNode> = {
    rooms: (
      <RoomWindows
        hotel={hotel}
        title={copy.home.roomsTitle}
        rooms={homeRooms.flatMap(
          (slug) =>
            rooms.filter(hasPage).find((room) => room.slug === slug) ?? [],
        )}
        action={{ label: copy.home.allRooms, href: to(hotel, "/rooms") }}
      />
    ),
    around: (
      <BentoGrid
        gap={look.bentoGap}
        className="pt-0 md:pt-0 xl:pt-0"
        items={[
          {
            id: "wide",
            size: "wide",
            image: (
              <SitePhoto
                photo={around.wide}
                sizes="(min-width: 1024px) 66vw, 100vw"
              />
            ),
          },
          tides && {
            id: "tides",
            tone: "muted",
            content: (
              <WaterTile clock={clock} tides={tides} words={copy.tides} />
            ),
          },
          ...around.tiles.map(({ text, photo }, index) => ({
            id: `tile-${index}`,
            // The first one stands beside the view, under the tides.
            size: index === 0 && !tides ? ("tall" as const) : undefined,
            image: (
              <SitePhoto photo={photo} sizes="(min-width: 768px) 50vw, 100vw" />
            ),
            content: text,
          })),
        ]}
      />
    ),
    people: (
      <TeamGrid
        title={copy.home.peopleTitle}
        columns={people.length === 3 ? 3 : 4}
        people={people.map(({ photo, ...person }) => ({
          ...person,
          image: photo && (
            <SitePhoto photo={photo} sizes="(min-width: 768px) 25vw, 100vw" />
          ),
        }))}
      />
    ),
    reviews: reviews.length > 0 && (
      <Testimonials
        title={copy.home.reviewsTitle}
        items={reviews.map(({ quote, name, detail, photo }) => ({
          quote,
          name,
          detail,
          image: photo && (
            <SitePhoto photo={photo} sizes="(min-width: 1024px) 80vw, 100vw" />
          ),
        }))}
      />
    ),
    answer: <DeskStrip hotel={hotel} />,
  };

  return (
    <SiteFrame hotel={hotel} overPhoto letter demo={demo}>
      <HeroPhoto
        className="pt-28 md:pt-32 xl:pt-40"
        title={copy.home.title}
        description={`${copy.home.description} ${hotel.priceLine}.`}
        actions={
          takesNights
            ? []
            : [{ label: copy.pickNights, href: getBookHref(hotel) }]
        }
        media={
          <SitePhoto
            first
            photo={photos.hero}
            // It is wide and a phone shows a strip of it, as high as the screen.
            sizes="(min-width: 1024px) 100vw, 250vw"
          />
        }
        focus={photos.hero.focus}
        narrowFocus={photos.hero.focusPhone ?? photos.hero.focus}
        textPosition={look.heroText}
        linkComponent={SiteLink}
      >
        {takesNights && (
          <NightsBar
            clock={clock}
            action={getBookHref(hotel)}
            maxGuests={hotel.maxGuests}
            searchLabel={copy.pickNights}
            locale={hotel.locale}
          />
        )}
      </HeroPhoto>
      {look.homeOrder.map((part) => (
        <Fragment key={part}>{parts[part]}</Fragment>
      ))}
    </SiteFrame>
  );
}
