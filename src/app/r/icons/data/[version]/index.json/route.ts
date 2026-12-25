import { getWallText } from "@/icons/data";
import { forVersion } from "@/icons/request";

/** Every icon by name, for the search and the wall on the page. */
export async function GET(
  _: Request,
  { params }: RouteContext<"/r/icons/data/[version]/index.json">,
) {
  const { version } = await params;
  return new Response(getWallText(), {
    headers: { ...forVersion(version), "Content-Type": "application/json" },
  });
}
