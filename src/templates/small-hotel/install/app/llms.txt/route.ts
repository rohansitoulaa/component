import { getLlmsText } from "@/templates/shared/lib/launch";
import { formatPrice } from "@/templates/shared/lib/site";
import { hotel } from "../../lib/hotel";
import { getPages } from "../../lib/pages";

export const dynamic = "force-static";

export function GET() {
  const text = getLlmsText(hotel, {
    intro: hotel.copy.home.description,
    pages: getPages(hotel),
    facts: [
      `Prices: ${hotel.priceLine}`,
      `Arrive from ${hotel.arriveFrom}, leave by ${hotel.leaveBy}`,
      ...hotel.rooms.map(
        (room) =>
          `${room.name}, ${room.detail}: ${formatPrice(hotel, room.price)}, sleeps ${room.sleeps}. ${room.line}`,
      ),
    ],
  });
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
