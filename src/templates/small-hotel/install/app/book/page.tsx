import { redirect } from "next/navigation";
import { getMetadata } from "@/templates/shared/lib/site";
import { getToday } from "@/templates/shared/lib/nights";
import { BookPage } from "../../components/site/book-page";
import { getBookingAddress } from "../../lib/booking";
import { hotel } from "../../lib/hotel";
import { sendRequest } from "../../lib/send-request";
import { readStay } from "../../lib/stay";

const { metaTitle, metaDescription } = hotel.copy.book;

export const metadata = getMetadata(hotel, {
  path: "/book",
  title: `${metaTitle} | ${hotel.name}`,
  description: metaDescription,
});

/** The only page made on request, so today is today and the nights are in it. */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const search = await searchParams;
  const today = getToday(hotel);
  const stay = readStay(search, hotel, today);

  if (hotel.booking.kind === "engine") {
    const room = hotel.rooms.find(({ slug }) => slug === stay.room);
    redirect(getBookingAddress(hotel.booking, stay, room));
  }
  return (
    <BookPage
      hotel={hotel}
      today={today}
      stay={stay}
      onSend={sendRequest}
      action="/book/send"
    />
  );
}
