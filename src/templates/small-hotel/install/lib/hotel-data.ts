import { formatPrice } from "@/templates/shared/lib/site";
import type { Hotel } from "./hotel-type";

/**
 * What search engines read about a hotel, on top of what every business has.
 * It says nothing about single rooms or nights, because the site doesn't know.
 */
export function getHotelData(hotel: Hotel) {
  const { rooms, photos, arriveFrom, leaveBy, pets, stars } = hotel;
  const prices = rooms.map(({ price }) => price.amount);
  const [lowest, highest] = [Math.min(...prices), Math.max(...prices)].map(
    (amount) => formatPrice(hotel, { amount }),
  );
  return {
    image: photos.hero.src,
    checkinTime: arriveFrom,
    checkoutTime: leaveBy,
    numberOfRooms: rooms.length,
    petsAllowed: pets,
    priceRange: lowest === highest ? lowest : `${lowest} to ${highest}`,
    starRating: stars && { "@type": "Rating", ratingValue: stars },
  };
}
