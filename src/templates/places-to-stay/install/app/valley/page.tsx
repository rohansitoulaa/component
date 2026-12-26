import { getMetadata } from "@/templates/shared/lib/site";
import { FailedPage } from "../../components/site/failed-page";
import { ValleyPage } from "../../components/site/valley-page";
import { agency } from "../../lib/agency";
import { api } from "../../lib/data";
import { countHouses } from "../../lib/owned";

const { metaTitle, metaDescription } = agency.copy.valley;

export const metadata = getMetadata(agency, {
  path: "/valley",
  title: `${metaTitle} | ${agency.name}`,
  description: metaDescription,
});

export default async function Page() {
  const owners = await api.getOwners();
  if (!owners.ok) return <FailedPage agency={agency} current="valley" />;
  return <ValleyPage agency={agency} houses={countHouses(owners.data)} />;
}
