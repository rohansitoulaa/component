import type { Metadata } from "next";
import { AnswerPage } from "../../../components/site/answer-page";
import { agency } from "../../../lib/agency";
import { askProblems } from "../../../lib/ask-answer";

export const metadata: Metadata = {
  title: `${agency.copy.ask.metaTitle} | ${agency.name}`,
  robots: { index: false },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    "sent",
    "not-sent",
    ...askProblems.map((why) => `not-sent-${why}`),
  ].map((answer) => ({ answer }));
}

export default async function Page({
  params,
}: {
  params: Promise<{ answer: string }>;
}) {
  const { answer } = await params;
  return (
    <AnswerPage
      agency={agency}
      answer={{
        sent: answer === "sent",
        why: askProblems.find((why) => answer === `not-sent-${why}`),
      }}
    />
  );
}
