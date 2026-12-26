import { getLlmsText } from "@/templates/shared/lib/launch";
import { agency } from "../../lib/agency";
import { api } from "../../lib/data";
import { getPages } from "../../lib/pages";

export const dynamic = "force-static";

export async function GET() {
  const owners = await api.getOwners();
  const text = getLlmsText(agency, {
    intro: agency.copy.home.text,
    pages: getPages(agency, owners.ok ? owners.data : []),
    facts: ["Every price is for the whole stay, with every fee in it"],
  });
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
