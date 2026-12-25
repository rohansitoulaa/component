import type { NextRequest } from "next/server";
import { getIconCode, getIconCodeFile, isStroke } from "@/icons/code";
import { getSourcePage } from "@/icons/data";
import { strokeRange } from "@/icons/drawing";
import { getLicenceNames, libraries } from "@/icons/licences";
import { badRequest, notFound, untilDeploy } from "@/icons/request";

/**
 * The code of one icon, to copy. With `html=1` it also comes coloured, which
 * takes longer and is three times the size, so ask for that only to show it.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const id = params.get("id") ?? "";
  const language = params.get("lang") ?? "ts";
  const width = params.get("stroke");
  const stroke = width ? Number(width) : undefined;

  if (language !== "ts" && language !== "js") {
    return badRequest([{ field: "lang", message: "lang must be ts or js." }]);
  }
  if (stroke !== undefined && !isStroke(stroke)) {
    const { min, max, step } = strokeRange;
    const message = `stroke must be from ${min} to ${max} in steps of ${step}.`;
    return badRequest([{ field: "stroke", message }]);
  }

  const made = await getIconCode(id, language, stroke);
  if (!made) return notFound("No such icon.");
  const { entry } = made;
  const file =
    params.get("html") === "1"
      ? await getIconCodeFile(id, language, stroke)
      : { name: `${id}.${language}x`, code: made.code };
  return Response.json(
    {
      file,
      component: made.component,
      packages: made.packages,
      stroke: made.stroke,
      library: libraries[entry.library].name,
      style: libraries[entry.library].styles[entry.style].name,
      licence: getLicenceNames(entry.library, entry.style),
      source: getSourcePage(entry),
    },
    // The code can change while the drawing doesn't, so not for good.
    { headers: untilDeploy },
  );
}
