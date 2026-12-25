import { BookingCard, type BookingDay } from "./booking-card";

type HaircutProps = {
  days: BookingDay[];
  /** Rejects when someone else was faster. */
  book: (date: string, time: string) => Promise<void>;
};

export function Haircut({ days, book }: HaircutProps) {
  return (
    <BookingCard
      title="Cut and dry with Marta"
      description="50 minutes at the Harbour Street salon"
      days={days}
      onBook={book}
    />
  );
}
