import { getLlmsText } from "@/templates/shared/lib/launch";
import { agency } from "../../lib/agency";
import { api } from "../../lib/data";
import { getPages } from "../../lib/pages";
import { usualParty } from "../../lib/search";
import { sayExtraEach } from "../../lib/words";

export const dynamic = "force-static";

export async function GET() {
  const [owners, houses] = await Promise.all([
    api.getOwners(),
    api.getPlaces({ ...usualParty, page: 1 }),
  ]);
  const extras = houses.ok
    ? houses.data.fits.flatMap(({ place }) => place.extras ?? [])
    : [];
  const names = new Set(
    extras.map((extra) => `${extra.name}, ${sayExtraEach(agency, extra)}`),
  );
  const text = getLlmsText(agency, {
    intro: agency.copy.home.text,
    pages: getPages(agency, owners.ok ? owners.data : []),
    facts: [
      "Every price is for the whole stay, with every fee in it",
      ...[...names].map(
        (name) => `Not in it, and only for who wants it: ${name}`,
      ),
    ],
  });
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
