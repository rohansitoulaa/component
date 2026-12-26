import type { Metadata } from "next";
import { AskPage } from "../../components/site/ask-page";
import { FailedPage } from "../../components/site/failed-page";
import { agency } from "../../lib/agency";
import { api } from "../../lib/data";
import { readPage, type PageSearch } from "../../lib/page-search";
import { sendQuestion } from "../../lib/send-question";

export const metadata: Metadata = {
  title: `${agency.copy.ask.metaTitle} | ${agency.name}`,
  robots: { index: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: PageSearch;
}) {
  const { today, search, slugs } = await readPage(searchParams);
  const found = await api.getSome(slugs, search);
  if (!found.ok) return <FailedPage agency={agency} />;
  return (
    <AskPage
      agency={agency}
      today={today}
      search={search}
      {...found.data}
      onSend={sendQuestion}
      action="/ask/send"
    />
  );
}
