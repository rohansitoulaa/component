import Image from "next/image";
import { EventCard } from "./event-card";

type ConcertProps = {
  seat?: string;
  /** Rejects when the seat is gone. */
  book: () => Promise<void>;
};

export function Concert({ seat, book }: ConcertProps) {
  return (
    <EventCard
      title="Six basses, no violins"
      starts="2027-02-13T19:30"
      venue="Tannery Hall, Leeds"
      photo={
        <Image
          src="/events/basses.jpg"
          alt="Two double basses side by side"
          fill
          sizes="17rem"
        />
      }
      price={28}
      currency="GBP"
      defaultBooked={seat !== undefined}
      onBookedChange={book}
      code={seat}
    />
  );
}
