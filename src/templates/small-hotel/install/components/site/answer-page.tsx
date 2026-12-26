import { RequestAnswer } from "@/templates/shared/components/site/request-answer";
import type { NightProblem } from "@/templates/shared/lib/nights";
import type { Hotel } from "../../lib/hotel-type";
import { SiteFrame, type Demo } from "./site-frame";

/** What the forms lead to where scripts are off. */
export function AnswerPage({
  hotel,
  about,
  sent,
  why,
  demo,
}: {
  hotel: Hotel;
  about: "book" | "letter";
  sent: boolean;
  /** Why the nights weren't sent. */
  why?: NightProblem;
  demo?: Demo;
}) {
  const { book, letter } = hotel.copy;
  const notSent = {
    "too-short": book.tooShortPage.replace(
      "{nights}",
      `${hotel.minNights ?? 1}`,
    ),
    closed: book.closedPage,
    over: book.overPage,
  };
  const words =
    about === "letter" && letter
      ? letter
      : { sent: book.sentPage, notSent: why ? notSent[why] : book.notSentPage };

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
