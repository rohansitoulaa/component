import { getMetadata } from "@/templates/shared/lib/site";
import { HomePage } from "../components/site/home-page";
import { hotel } from "../lib/hotel";

export const metadata = getMetadata(hotel, {
  path: "/",
  title: `${hotel.name} | ${hotel.what}`,
  description: hotel.copy.home.metaDescription,
});

export default function Page() {
  return <HomePage hotel={hotel} />;
}
