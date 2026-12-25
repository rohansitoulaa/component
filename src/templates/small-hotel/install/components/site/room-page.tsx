import { RoomDetail } from "@/library/room-detail/room-detail";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import { getBookHref } from "../../lib/booking";
import type { Hotel } from "../../lib/hotel-type";
import { hasPage, type RoomWithPage } from "../../lib/rooms";
import { RoomWindows } from "./room-windows";
import { SiteFrame, type Demo } from "./site-frame";

export function RoomPage({
  hotel,
  room,
  demo,
}: {
  hotel: Hotel;
  room: RoomWithPage;
  demo?: Demo;
}) {
  const { rooms, currency, locale, copy } = hotel;
  const { name, price, photos, page } = room;
  const others = rooms.filter(hasPage).filter(({ slug }) => slug !== room.slug);

  return (
    <SiteFrame hotel={hotel} current="rooms" demo={demo}>
      <RoomDetail
        // Another room starts at its first photo.
        key={room.slug}
        // Square on a phone, so the price is on the first screen. On a wide
        // one the words stay under the header.
        className="max-sm:[&_ul>li]:aspect-square lg:[&_[class*=sticky]]:top-28"
        title={page.title}
        price={price.amount}
        from={price.from}
        priceUnit={copy.priceUnit}
        paragraphs={page.paragraphs}
        facts={page.facts}
        photos={photos.map((photo, index) => (
          <SitePhoto
            key={photo.src}
            photo={photo}
            first={index === 0}
            sizes="(min-width: 768px) 60vw, 100vw"
          />
        ))}
        action={{
          label: copy.askFor.replace("{room}", name),
          href: getBookHref(hotel, room),
        }}
        currency={currency}
        locale={locale}
        linkComponent={SiteLink}
      />
      {others.length > 0 && (
        <RoomWindows
          hotel={hotel}
          size="small"
          title={copy.room.othersTitle}
          rooms={others.slice(0, 3)}
        />
      )}
    </SiteFrame>
  );
}
