import { getMetadata } from "@/templates/shared/lib/site";
import { KitchenPage } from "../../components/site/kitchen-page";
import { hotel } from "../../lib/hotel";
import { getKitchenWords } from "../../lib/pages";

export const metadata = getMetadata(hotel, {
  path: "/kitchen",
  title: `${getKitchenWords(hotel).title} | ${hotel.name}`,
  description: hotel.copy.kitchen.metaDescription,
});

export default function Page() {
  return <KitchenPage hotel={hotel} />;
}
