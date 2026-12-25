import { RequestAnswer } from "@/templates/shared/components/site/request-answer";
import type { Hotel } from "../../lib/hotel-type";
import { SiteFrame, type Demo } from "./site-frame";

/** What the forms lead to where scripts are off. */
export function AnswerPage({
  hotel,
  about,
  sent,
  demo,
}: {
  hotel: Hotel;
  about: "book" | "letter";
  sent: boolean;
  demo?: Demo;
}) {
  const { book, letter } = hotel.copy;
  const words =
    about === "letter" && letter
      ? letter
      : { sent: book.sentPage, notSent: book.notSentPage };

  return (
    <SiteFrame
      hotel={hotel}
      current={about === "book" ? "book" : undefined}
      demo={demo}
    >
      <RequestAnswer site={hotel} sent={sent} words={words} />
    </SiteFrame>
  );
}
