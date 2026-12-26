"use client";

import { useMemo } from "react";
import { DemoFonts } from "@/gallery/demo-fonts";
import type { TemplatePreviewProps } from "@/registry/define-template";
import { getToday } from "@/templates/shared/lib/nights";
import { headings, text } from "./demos/varnside-fonts";
import { AnswerPage } from "./install/components/site/answer-page";
import { AskPage } from "./install/components/site/ask-page";
import { FailedPage } from "./install/components/site/failed-page";
import { HomePage } from "./install/components/site/home-page";
import { KeysPage } from "./install/components/site/keys-page";
import { NotFoundPage } from "./install/components/site/not-found-page";
import { OwnerPage } from "./install/components/site/owner-page";
import { PlacePage } from "./install/components/site/place-page";
import { SidePage } from "./install/components/site/side-page";
import { ValleyPage } from "./install/components/site/valley-page";
import { agency as varnside } from "./install/lib/agency";
import { createAnswers } from "./install/lib/data/file";
import { countHouses, hasOwnPage } from "./install/lib/owned";
import { owners } from "./install/lib/owners";
import { places } from "./install/lib/places";
import { readPlaces, readSearch, usualParty } from "./install/lib/search";
import meta from "./meta";

/** Nothing leaves the browser. */
async function pretendToSend() {
  await new Promise((done) => setTimeout(done, 1000));
  return { sent: true };
}

/** The pages in Magpie, at the paths in meta.ts. */
export default function Preview(props: TemplatePreviewProps) {
  return (
    <>
      <DemoFonts text={text} headings={headings} />
      <Page {...props} />
    </>
  );
}

function Page({
  path,
  base,
  search: address,
  navigate,
  // The seasons are of one year, so it is a Thursday in May unless the address
  // says otherwise.
  now = meta.demos[0].now,
}: TemplatePreviewProps) {
  const agency = useMemo(() => ({ ...varnside, base, now }), [base, now]);
  const answers = useMemo(
    () => createAnswers({ places, owners, site: agency }),
    [agency],
  );
  const asked = new URLSearchParams(address);
  const today = getToday(agency);
  const search = readSearch(Object.fromEntries(asked), { today });
  const slugs = readPlaces(asked.getAll("places"));
  const shared = { agency, today };

  const allOwners = answers.getOwners();
  if (!allOwners.ok) return <FailedPage agency={agency} />;

  if (path === "/") {
    const page = answers.getPlaces(search);
    return page.ok ? (
      <HomePage {...shared} page={page.data} kept={slugs} navigate={navigate} />
    ) : (
      <FailedPage agency={agency} current="houses" />
    );
  }
  if (path === "/side-by-side" || path === "/ask") {
    const found = answers.getSome(slugs, search);
    if (!found.ok) return <FailedPage agency={agency} />;
    const props = { ...shared, search, ...found.data };
    return path === "/ask" ? (
      <AskPage {...props} onSend={pretendToSend} />
    ) : (
      <SidePage {...props} />
    );
  }
  if (path === "/ask/sent" || path === "/ask/not-sent") {
    return (
      <AnswerPage agency={agency} answer={{ sent: path === "/ask/sent" }} />
    );
  }
  if (path === "/valley") {
    return <ValleyPage agency={agency} houses={countHouses(allOwners.data)} />;
  }
  if (path === "/keys") {
    return <KeysPage agency={agency} owners={allOwners.data} />;
  }

  const [, kind, slug] = path.split("/");
  if (kind === "places") {
    const found = answers.getSome([slug], search);
    const offer = found.ok ? found.data.places[0] : undefined;
    if (offer) {
      return (
        <PlacePage
          {...shared}
          search={search}
          offer={offer}
          owner={allOwners.data.find(({ slug }) => slug === offer.place.owner)}
          navigate={navigate}
        />
      );
    }
  }
  if (kind === "owners") {
    const owner = allOwners.data.find((one) => one.slug === slug);
    const houses =
      owner &&
      hasOwnPage(owner) &&
      answers.getSome(
        owner.houses.map(({ slug }) => slug),
        usualParty,
      );
    if (owner && houses && houses.ok) {
      return (
        <OwnerPage
          agency={agency}
          today={shared.today}
          owner={owner}
          houses={houses.data.places}
        />
      );
    }
  }
  return <NotFoundPage agency={agency} />;
}
