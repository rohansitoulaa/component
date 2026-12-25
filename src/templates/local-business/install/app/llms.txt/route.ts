import { business } from "../../lib/business";
import { getLlmsText } from "@/templates/shared/lib/launch";
import { getPages } from "../../lib/pages";

export const dynamic = "force-static";

export function GET() {
  const towns = business.area.places.map(({ name }) => name).join(", ");
  const text = getLlmsText(business, {
    intro: business.copy.home.description,
    pages: getPages(business),
    facts: [`Towns: ${towns}`],
  });
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
