import type { Metadata } from "next";
import { AnswerPage } from "../../../components/site/answer-page";
import { hotel } from "../../../lib/hotel";

export const metadata: Metadata = {
  title: `${hotel.copy.letter?.title ?? hotel.name} | ${hotel.name}`,
  robots: { index: false },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ answer: "sent" }, { answer: "not-sent" }];
}

export default async function Page({
  params,
}: {
  params: Promise<{ answer: string }>;
}) {
  const { answer } = await params;
  return <AnswerPage hotel={hotel} about="letter" sent={answer === "sent"} />;
}
