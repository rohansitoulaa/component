import type { Page } from "@/templates/shared/lib/launch";
import type { Hotel } from "./hotel-type";
import { hasPage } from "./rooms";

/** What the page about food says it is. Without a dinner, it is breakfast. */
export function getKitchenWords({ dinner, breakfast, copy }: Hotel) {
  return dinner
    ? { name: copy.nav.kitchen, title: copy.kitchen.metaTitle }
    : { name: copy.nav.breakfast, title: breakfast.title };
}

/** Every page for the sitemap and llms.txt. */
export function getPages(hotel: Hotel): Page[] {
  const { rooms, booking, copy, name } = hotel;
  const { nav, home, kitchen, gettingHere, book } = copy;
  return [
    { path: "/", title: name, description: home.metaDescription },
    {
      path: "/rooms",
      title: nav.rooms,
      description: copy.rooms.metaDescription,
    },
    ...rooms.filter(hasPage).map(({ slug, page }) => ({
      path: `/rooms/${slug}`,
      title: page.title,
      description: page.description,
    })),
    {
      path: "/kitchen",
      title: getKitchenWords(hotel).name,
      description: kitchen.metaDescription,
    },
    {
      path: "/getting-here",
      title: nav.gettingHere,
      description: gettingHere.metaDescription,
    },
    // With a booking system it only leads on.
    ...(booking.kind === "request"
      ? [
          {
            path: "/book",
            title: book.metaTitle,
            description: book.metaDescription,
          },
        ]
      : []),
  ];
}
