import { getMetadata } from "@/templates/shared/lib/site";
import { RoomsPage } from "../../components/site/rooms-page";
import { hotel } from "../../lib/hotel";

const { metaTitle, metaDescription } = hotel.copy.rooms;

export const metadata = getMetadata(hotel, {
  path: "/rooms",
  title: `${metaTitle} | ${hotel.name}`,
  description: metaDescription,
});

export default function Page() {
  return <RoomsPage hotel={hotel} />;
}
