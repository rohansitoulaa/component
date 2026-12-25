import type { Page } from "@/templates/shared/lib/launch";
import type { Business } from "./business-type";

/** Every page for the sitemap and llms.txt. */
export function getPages({ services, copy, name }: Business): Page[] {
  const { nav, home, about, contact } = copy;
  return [
    { path: "/", title: name, description: home.metaDescription },
    {
      path: "/services",
      title: nav.services,
      description: copy.services.metaDescription,
    },
    ...services.flatMap(({ slug, page }) =>
      page
        ? {
            path: `/services/${slug}`,
            title: page.title,
            description: page.description,
          }
        : [],
    ),
    { path: "/about", title: nav.about, description: about.metaDescription },
    {
      path: "/contact",
      title: nav.contact,
      description: contact.metaDescription,
    },
  ];
}
