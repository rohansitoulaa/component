import type { Metadata } from "next";
import { RequestAnswerPage } from "../../../components/site/request-answer-page";
import { business } from "../../../lib/business";

export const metadata: Metadata = {
  title: `${business.copy.nav.contact} | ${business.name}`,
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
  return <RequestAnswerPage business={business} sent={answer === "sent"} />;
}
