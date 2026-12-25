import { PriceList } from "@/library/price-list/price-list";
import { Questions } from "@/library/questions/questions";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import type { Hotel } from "../../lib/hotel-type";
import { getRoomHref, hasPage } from "../../lib/rooms";
import { RoomWindows } from "./room-windows";
import { SiteFrame, type Demo } from "./site-frame";

export function RoomsPage({ hotel, demo }: { hotel: Hotel; demo?: Demo }) {
  const { rooms, currency, locale, copy } = hotel;
  const words = copy.rooms;

  return (
    <SiteFrame hotel={hotel} current="rooms" demo={demo}>
      <RoomWindows
        hotel={hotel}
        headingLevel={1}
        title={words.title}
        description={words.intro}
        rooms={rooms.filter(hasPage)}
        first
        turned
      />
      <PriceList
        title={words.pricesTitle}
        currency={currency}
        locale={locale}
        groups={[
          {
            ...words.pricesFor,
            items: rooms.map((room) => ({
              name: `${room.name}, ${room.detail.toLocaleLowerCase(locale)}`,
              text: room.line,
              price: room.price.amount,
              from: room.price.from,
              detail: (
                <>
                  {words.sleeps.replace("{count}", `${room.sleeps}`)}
                  {!hasPage(room) && (
                    <span className="block text-foreground">
                      {words.askForIt}
                    </span>
                  )}
                </>
              ),
              href: getRoomHref(hotel, room),
            })),
          },
        ]}
        linkComponent={SiteLink}
      />
      <Questions title={words.questionsTitle} items={words.questions} />
    </SiteFrame>
  );
}
