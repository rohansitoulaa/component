"use client";

import { DemoFonts } from "@/gallery/demo-fonts";
import type { TemplatePreviewProps } from "@/registry/define-template";
import { getToday } from "@/templates/shared/lib/nights";
import { headings, text } from "./demos/tidewaiter-fonts";
import { AnswerPage } from "./install/components/site/answer-page";
import { BookPage } from "./install/components/site/book-page";
import { GettingHerePage } from "./install/components/site/getting-here-page";
import { HomePage } from "./install/components/site/home-page";
import { KitchenPage } from "./install/components/site/kitchen-page";
import { NotFoundPage } from "./install/components/site/not-found-page";
import { RoomPage } from "./install/components/site/room-page";
import { RoomsPage } from "./install/components/site/rooms-page";
import type { Demo } from "./install/components/site/site-frame";
import { hotel as tidewaiter } from "./install/lib/hotel";
import type { Hotel } from "./install/lib/hotel-type";
import { hasPage } from "./install/lib/rooms";
import { readStay } from "./install/lib/stay";
import meta from "./meta";

/** Nothing leaves the browser. */
const wait = () => new Promise<void>((done) => setTimeout(done, 1000));

async function pretendToSend() {
  await wait();
  return { sent: true };
}

/** The tides are made up, and only a gallery may show those. */
const demo: Demo = { tides: tidewaiter.tides, onSubscribe: wait };

/** The pages in Magpie, at the paths in meta.ts. */
export default function Preview({
  path,
  base,
  search,
  // The menu, the letter and the tides are of one week in June, so it is a
  // Friday in it unless the address says otherwise.
  now = meta.demos[0].now,
}: TemplatePreviewProps) {
  return (
    <>
      <DemoFonts text={text} headings={headings} />
      <Page hotel={{ ...tidewaiter, base, now }} path={path} search={search} />
    </>
  );
}

function Page({
  hotel,
  path,
  search,
}: {
  hotel: Hotel;
  path: string;
  search: string;
}) {
  const props = { hotel, demo };
  if (path === "/") return <HomePage {...props} />;
  if (path === "/rooms") return <RoomsPage {...props} />;
  if (path === "/kitchen") return <KitchenPage {...props} />;
  if (path === "/getting-here") return <GettingHerePage {...props} />;
  if (path === "/book") {
    const today = getToday(hotel);
    const asked = Object.fromEntries(new URLSearchParams(search));
    return (
      <BookPage
        {...props}
        today={today}
        stay={readStay(asked, hotel, today)}
        onSend={pretendToSend}
      />
    );
  }
  if (path === "/book/sent" || path === "/book/not-sent") {
    return <AnswerPage {...props} about="book" sent={path === "/book/sent"} />;
  }
  const room = hotel.rooms
    .filter(hasPage)
    .find(({ slug }) => path === `/rooms/${slug}`);
  return room ? (
    <RoomPage {...props} room={room} />
  ) : (
    <NotFoundPage {...props} />
  );
}
