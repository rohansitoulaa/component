import type { NextRequest } from "next/server";
import { getDrawingText } from "@/icons/data";
import { badRequest, forVersion } from "@/icons/request";
import { mostDrawings } from "@/icons/wall";

/** The drawings of the icons asked for, by id. Unknown ids are left out. */
export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/r/icons/data/[version]/drawings.json">,
) {
  const { version } = await params;
  const text = request.nextUrl.searchParams.get("ids") ?? "";
  const ids = new Set(text.split(",").filter(Boolean));
  if (ids.size === 0 || ids.size > mostDrawings) {
    return badRequest([
      { field: "ids", message: `ids must hold 1 to ${mostDrawings} ids.` },
    ]);
  }
  const found = [...ids].flatMap((id) => {
    const drawing = getDrawingText(id);
    return drawing ? `${JSON.stringify(id)}:${drawing}` : [];
  });
  // The drawings are kept as text, so nothing is parsed and written again.
  return new Response(`{${found.join(",")}}`, {
    headers: { ...forVersion(version), "Content-Type": "application/json" },
  });
}
