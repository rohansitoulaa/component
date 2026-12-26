import { getMetadata } from "@/templates/shared/lib/site";
import { FailedPage } from "../../components/site/failed-page";
import { KeysPage } from "../../components/site/keys-page";
import { agency } from "../../lib/agency";
import { api } from "../../lib/data";

const { metaTitle, metaDescription } = agency.copy.keys;

export const metadata = getMetadata(agency, {
  path: "/keys",
  title: `${metaTitle} | ${agency.name}`,
  description: metaDescription,
});

export default async function Page() {
  const owners = await api.getOwners();
  if (!owners.ok) return <FailedPage agency={agency} current="keys" />;
  return <KeysPage agency={agency} owners={owners.data} />;
}
