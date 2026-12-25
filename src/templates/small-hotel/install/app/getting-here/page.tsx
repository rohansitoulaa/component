import { getMetadata } from "@/templates/shared/lib/site";
import { GettingHerePage } from "../../components/site/getting-here-page";
import { hotel } from "../../lib/hotel";

const { metaTitle, metaDescription } = hotel.copy.gettingHere;

export const metadata = getMetadata(hotel, {
  path: "/getting-here",
  title: `${metaTitle} | ${hotel.name}`,
  description: metaDescription,
});

export default function Page() {
  return <GettingHerePage hotel={hotel} />;
}
