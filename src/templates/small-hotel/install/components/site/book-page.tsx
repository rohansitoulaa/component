import { Questions } from "@/library/questions/questions";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import type { RequestAnswer } from "@/templates/shared/lib/post-form";
import { getClock } from "@/templates/shared/lib/site";
import { getClosedNights } from "../../lib/dates";
import type { Hotel } from "../../lib/hotel-type";
import { getOtherChoices } from "../../lib/rooms";
import type { Stay } from "../../lib/stay";
import { getLowWaters, getTides } from "../../lib/tides";
import { BookForm } from "./book-form";
import { SiteFrame, type Demo } from "./site-frame";

export function BookPage({
  hotel,
  today,
  stay,
  onSend,
  action,
  demo,
}: {
  hotel: Hotel;
  /** Where the hotel is, as YYYY-MM-DD. */
  today: string;
  /** From the address, checked. */
  stay: Stay;
  /** Sends the question, and says whether somebody will read it. */
  onSend: (form: FormData) => Promise<RequestAnswer>;
  /** Takes the form where scripts are off, or not there yet. */
  action?: string;
  demo?: Demo;
}) {
  const { rooms, phone, photos, copy } = hotel;
  const { any, two } = getOtherChoices(hotel);
  const others = [any, two && { ...two, fewest: any.sleeps + 1 }];
  const isMany = two && stay.guests && stay.guests > any.sleeps;
  const tides = demo?.tides ?? getTides(hotel);

  return (
    <SiteFrame hotel={hotel} current="book" demo={demo}>
      <BookForm
        // Another address starts over.
        key={JSON.stringify(stay)}
        words={copy.book}
        phone={phone}
        clock={getClock(hotel)}
        currency={hotel.currency}
        today={today}
        stay={stay}
        firstRoom={isMany ? two.id : any?.id}
        closed={getClosedNights(hotel)}
        lowWaters={tides && getLowWaters(tides)}
        tideWords={copy.tides}
        minNights={hotel.minNights}
        maxGuests={hotel.maxGuests}
        rooms={[
          ...others.flatMap((choice) =>
            choice
              ? {
                  ...choice,
                  price: choice.price.amount,
                  from: choice.price.from,
                  upTo: choice.price.upTo,
                  // The house, because no room is picked yet.
                  image: (
                    <SitePhoto
                      photo={{ ...photos.menu, alt: "" }}
                      sizes="25rem"
                    />
                  ),
                }
              : [],
          ),
          ...rooms.map(({ slug, name, detail, price, sleeps, photos }) => ({
            id: slug,
            name,
            detail,
            price: price.amount,
            from: price.from,
            sleeps,
            image: photos?.[0] ? (
              // Small in the list, and larger once it is asked for.
              <SitePhoto photo={{ ...photos[0], alt: "" }} sizes="25rem" />
            ) : (
              <span
                aria-hidden
                className="absolute inset-0 grid place-items-center text-4xl font-semibold text-muted-foreground tabular-nums"
              >
                {slug}
              </span>
            ),
          })),
        ]}
        privacyHref={hotel.privacyHref}
        onSend={onSend}
        action={action}
      />
      <Questions title={copy.book.questionsTitle} items={copy.book.questions} />
    </SiteFrame>
  );
}
