import type { Metadata } from "next";
import { NotFoundPage } from "../components/site/not-found-page";
import { hotel } from "../lib/hotel";

export const metadata: Metadata = {
  title: `${hotel.copy.notFound.title} | ${hotel.name}`,
};

export default function Page() {
  return <NotFoundPage hotel={hotel} />;
}
