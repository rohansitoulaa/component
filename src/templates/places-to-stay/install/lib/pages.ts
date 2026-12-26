import type { Page } from "@/templates/shared/lib/launch";
import type { Agency } from "./agency-type";
import { countHouses, hasOwnPage } from "./owned";
import type { OwnerWithHouses } from "./places-type";
import { isLarge } from "./shape";
import { fill } from "./words";

/** Every page for the sitemap and llms.txt. */
export function getPages(agency: Agency, owners: OwnerWithHouses[]): Page[] {
  const { name, copy } = agency;
  const count = countHouses(owners);
  return [
    {
      path: "/",
      title: name,
      description: fill(copy.home.metaDescription, {
        count,
      }),
    },
    ...(isLarge(count)
      ? [
          {
            path: "/places",
            title: fill(copy.areas.all, { count }),
            description: fill(copy.areas.metaDescription, { count }),
          },
        ]
      : []),
    ...owners.flatMap(({ houses }) =>
      houses.map(({ slug, name, line }) => ({
        path: `/places/${slug}`,
        title: name,
        description: line,
      })),
    ),
    ...owners.filter(hasOwnPage).map(({ slug, name, houses }) => ({
      path: `/owners/${slug}`,
      title: name,
      description: fill(copy.owner.metaDescription, {
        name,
        count: houses.length,
      }),
    })),
    {
      path: "/valley",
      title: copy.valley.metaTitle,
      description: copy.valley.metaDescription,
    },
    {
      path: "/keys",
      title: copy.keys.metaTitle,
      description: copy.keys.metaDescription,
    },
  ];
}
