"use client";

import { useMemo } from "react";
import { DemoFonts } from "@/gallery/demo-fonts";
import type { TemplatePreviewProps } from "@/registry/define-template";
import { getToday } from "@/templates/shared/lib/nights";
import { beforeAnswers, firstHouses, firstOwners } from "./demos/first-week";
import { getManyHouses, manyOwners, withManyRoads } from "./demos/many-houses";
import { headings, text } from "./demos/varnside-fonts";
import { AreasPage } from "./install/components/site/areas-page";
import { AroundPage } from "./install/components/site/around-page";
import { AnswerPage } from "./install/components/site/answer-page";
import { AskPage } from "./install/components/site/ask-page";
import { FailedPage } from "./install/components/site/failed-page";
import { GonePage } from "./install/components/site/gone-page";
import { HomePage } from "./install/components/site/home-page";
import { LegalPage } from "./install/components/site/legal-page";
import { LoadingPage } from "./install/components/site/loading-page";
import { NotFoundPage } from "./install/components/site/not-found-page";
import { OwnerPage } from "./install/components/site/owner-page";
import { PeoplePage } from "./install/components/site/people-page";
import { PlacePage } from "./install/components/site/place-page";
import type { Navigate } from "./install/components/site/search-bar";
import { SidePage } from "./install/components/site/side-page";
import { agency as varnside } from "./install/lib/agency";
import { createAnswers } from "./install/lib/data/file";
import { getOwnersWithPage } from "./install/lib/owned";
import { owners } from "./install/lib/owners";
import { gone, places } from "./install/lib/places";
import {
  isAsked,
  mostKept,
  mostNamed,
  readPlaces,
  readSearch,
  usualParty,
} from "./install/lib/search";
import meta from "./meta";

/** Nothing leaves the browser. */
async function pretendToSend() {
  await new Promise((done) => setTimeout(done, 1000));
  return { sent: true };
}

const june = "arrive=2027-06-11&leave=2027-06-14";
const three = "places=the-smithy,under-the-tooth,last-stop";

/** What the address asks for in a state, unless it asks for something itself. */
const asks: Record<string, string> = {
  nights: `${june}&adults=4&${three}`,
  "none-fit": `${june}&adults=12&${three}`,
  one: `${june}&adults=9&places=two-barns`,
  "no-price": "arrive=2028-06-09&leave=2028-06-12&places=the-smithy",
  engine: `${june}&adults=4&${three}`,
  "first-week":
    "arrive=2027-05-21&leave=2027-05-24&adults=6&places=cabin-1,cabin-2",
};

function getExample(state: string, now: string, base: string) {
  const shared = { ...varnside, now, base };
  if (state === "several" || state === "many") {
    const [count, roads] = state === "many" ? [300, 6] : [40, 3];
    return {
      agency: withManyRoads(shared, roads),
      houses: { places: getManyHouses(count, roads), owners: manyOwners },
    };
  }
  if (state === "first-week") {
    return {
      agency: beforeAnswers(shared),
      houses: { places: firstHouses, owners: firstOwners },
    };
  }
  const booking = {
    kind: "engine" as const,
    address: "https://book.example/varnside",
    withNights:
      "https://book.example/varnside?from={arrive}&to={leave}&guests={guests}",
  };
  return {
    agency: state === "engine" ? { ...shared, booking } : shared,
    houses: {
      owners,
      gone,
      places:
        state === "no-photo"
          ? places.map((place) => ({ ...place, photos: [] }))
          : places,
    },
  };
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
  search: given,
  state = "ready",
  navigate: go,
  // The seasons are of one year, so it is a Thursday in May unless the address
  // says otherwise.
  now = meta.demos[0].now,
}: TemplatePreviewProps) {
  const { agency, answers } = useMemo(() => {
    const { agency, houses } = getExample(state, now, base);
    return { agency, answers: createAnswers({ ...houses, site: agency }) };
  }, [state, now, base]);
  const isGiven = ["arrive", "adults", "places"].some((name) =>
    new URLSearchParams(given).has(name),
  );
  const asked = new URLSearchParams(isGiven ? given : (asks[state] ?? given));
  const today = getToday(agency);
  const search = readSearch(Object.fromEntries(asked), { today });
  const slugs = readPlaces(asked.getAll("places"), mostNamed);
  const shared = { agency, today };
  const navigate: Navigate = async (href, options) => {
    if (state === "slow") await new Promise((done) => setTimeout(done, 3000));
    go(href, options);
  };
  const failed = <FailedPage agency={agency} />;

  const allOwners = answers.getOwners();
  if (!allOwners.ok) return failed;

  if (path === "/" || path === "/places") {
    if (state === "loading") {
      return <LoadingPage {...shared} search={search} navigate={navigate} />;
    }
    const page = answers.getPlaces(search);
    if (!page.ok || state === "failed") return failed;
    const { shape } = page.data;
    const props = { ...shared, kept: slugs.slice(0, mostKept), navigate };
    return shape.first === "areas" && path === "/" && !isAsked(search) ? (
      <AreasPage {...props} search={search} shape={shape} />
    ) : (
      <HomePage {...props} page={page.data} />
    );
  }
  if (path === "/side-by-side" || path === "/ask") {
    const found = answers.getSome(slugs, search);
    if (!found.ok || state === "failed") return failed;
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
  const { around, people } = agency.pages;
  if (path === around?.path) {
    return <AroundPage agency={agency} owners={allOwners.data} />;
  }
  if (path === "/imprint" || path === "/privacy") {
    const { imprint, privacy } = agency.legal;
    return (
      <LegalPage
        agency={agency}
        page={path === "/imprint" ? imprint : privacy}
      />
    );
  }
  if (path === people?.path) {
    return <PeoplePage agency={agency} owners={allOwners.data} />;
  }

  const [, kind, slug] = path.split("/");
  if (kind === "places") {
    if (state === "failed") return failed;
    const found = answers.getSome([slug], search);
    const offer = found.ok ? found.data.places[0] : undefined;
    if (offer) {
      return (
        <PlacePage
          {...shared}
          search={search}
          offer={offer}
          owners={allOwners.data}
          navigate={navigate}
        />
      );
    }
  }
  if (kind === "places") {
    const old = answers.getGone(slug);
    if (old.ok) {
      return <GonePage agency={agency} search={search} gone={old.data} />;
    }
  }
  if (kind === "owners") {
    const owner = getOwnersWithPage(allOwners.data).find(
      (one) => one.slug === slug,
    );
    const houses =
      owner &&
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
