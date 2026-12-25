import { notFound } from "next/navigation";
import { formatPrice, getMetadata } from "@/templates/shared/lib/site";
import { RoomPage } from "../../../components/site/room-page";
import { hotel } from "../../../lib/hotel";
import { hasPage } from "../../../lib/rooms";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return hotel.rooms.filter(hasPage).map(({ slug }) => ({ slug }));
}

async function findRoom(params: Props["params"]) {
  const { slug } = await params;
  const room = hotel.rooms.filter(hasPage).find((room) => room.slug === slug);
  return room ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const { slug, name, detail, price, page } = await findRoom(params);
  const cost = formatPrice(hotel, price).replace(/^From/, "from");
  return getMetadata(hotel, {
    path: `/rooms/${slug}`,
    title: `${name}, ${detail.toLocaleLowerCase(hotel.locale)}, ${cost} | ${hotel.name}`,
    description: page.description,
  });
}

export default async function Page({ params }: Props) {
  return <RoomPage hotel={hotel} room={await findRoom(params)} />;
}
