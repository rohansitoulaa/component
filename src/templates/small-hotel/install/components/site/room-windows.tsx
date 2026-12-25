import type { ComponentProps } from "react";
import { RoomList } from "@/library/room-list/room-list";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import type { Hotel } from "../../lib/hotel-type";
import { getRoomHref, type RoomWithPage } from "../../lib/rooms";

/** Rooms with their photo, line and price, each one a link to its page. */
export function RoomWindows({
  hotel,
  rooms,
  size,
  first = false,
  turned = false,
  ...props
}: {
  hotel: Hotel;
  rooms: RoomWithPage[];
  /** The first photo is on the first screen. */
  first?: boolean;
  /** The wide window on the other side than on the home page. */
  turned?: boolean;
} & Pick<
  ComponentProps<typeof RoomList>,
  "title" | "headingLevel" | "description" | "action" | "size"
>) {
  return (
    <RoomList
      {...props}
      size={size}
      rooms={rooms.map((room, index) => ({
        name: room.name,
        detail: room.detail,
        line: size === "small" ? undefined : room.line,
        price: room.price.amount,
        from: room.price.from,
        href: getRoomHref(hotel, room),
        image: (
          <SitePhoto
            photo={room.photos[0]}
            first={first && index === 0}
            sizes={
              size === "small"
                ? "(min-width: 768px) 33vw, 100vw"
                : "(min-width: 1024px) 50vw, 100vw"
            }
          />
        ),
      }))}
      wideSide={turned === (hotel.look.roomRow === "start") ? "end" : "start"}
      currency={hotel.currency}
      locale={hotel.locale}
      linkComponent={SiteLink}
    />
  );
}
