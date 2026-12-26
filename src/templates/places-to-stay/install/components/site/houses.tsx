import { Suspense } from "react";
import { agency } from "../../lib/agency";
import { api } from "../../lib/data";
import type { readPage } from "../../lib/page-search";
import { isAsked, mostKept } from "../../lib/search";
import { AreasPage } from "./areas-page";
import { FailedPage } from "./failed-page";
import { HomePage } from "./home-page";
import { LoadingPage } from "./loading-page";

type Props = {
  asked: Awaited<ReturnType<typeof readPage>>;
  /** The list, also when nobody has asked for anything. */
  isList?: boolean;
};

/** The first page, and the list of a large site. Grey rows stand in until the
    houses of another system are there. Those of the file are there at once, and
    a page this long would still show its grey rows first. No other page has
    them, because one that streams can't answer 404 any more. */
export function Houses(props: Props) {
  if (agency.data === "file") return <Found {...props} />;
  const { today, search } = props.asked;
  return (
    <Suspense
      fallback={<LoadingPage agency={agency} today={today} search={search} />}
    >
      <Found {...props} />
    </Suspense>
  );
}

async function Found({ asked: { today, search, slugs }, isList }: Props) {
  const page = await api.getPlaces(search);
  if (!page.ok) return <FailedPage agency={agency} current="houses" />;
  const shared = { agency, today, kept: slugs.slice(0, mostKept) };
  return page.data.shape.first === "areas" && !isList && !isAsked(search) ? (
    <AreasPage {...shared} search={search} shape={page.data.shape} />
  ) : (
    <HomePage {...shared} page={page.data} />
  );
}
