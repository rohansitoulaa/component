import { AnswerStrip } from "@/templates/shared/components/site/answer-strip";
import { getClock } from "@/templates/shared/lib/site";
import type { Hotel } from "../../lib/hotel-type";

/** Who is at the desk right now. */
export function DeskStrip({ hotel }: { hotel: Hotel }) {
  const { answers, phone, email } = hotel;
  return (
    <AnswerStrip
      clock={getClock(hotel)}
      answers={answers}
      phone={phone}
      email={email}
      tone="dark"
    />
  );
}
