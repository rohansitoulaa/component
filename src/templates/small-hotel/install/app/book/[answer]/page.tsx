import { nightProblems } from "@/templates/shared/lib/nights";
import type { Metadata } from "next";
import { AnswerPage } from "../../../components/site/answer-page";
import { hotel } from "../../../lib/hotel";

export const metadata: Metadata = {
  title: `${hotel.copy.nav.book} | ${hotel.name}`,
  robots: { index: false },
};

export const dynamicParams = false;

export function generateStaticParams() {
  const possible = nightProblems.filter(
    (why) =>
      (why !== "too-short" || hotel.minNights) &&
      (why !== "closed" || hotel.closed?.length),
  );
  return [
    { answer: "sent" },
    { answer: "not-sent" },
    ...possible.map((why) => ({ answer: `not-sent-${why}` })),
  ];
}

export default async function Page({
  params,
}: {
  params: Promise<{ answer: string }>;
}) {
  const { answer } = await params;
  return (
    <AnswerPage
      hotel={hotel}
      about="book"
      sent={answer === "sent"}
      why={nightProblems.find((why) => answer === `not-sent-${why}`)}
    />
  );
}
